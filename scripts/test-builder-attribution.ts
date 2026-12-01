/**
 * Automated Test Suite — Base Builder Code Attribution (ERC-8021)
 * Official Builder Code: bc_1c8q8gk3
 *
 * Verifies:
 * 1. Official Builder Code and generated ERC-8021 suffix bytes
 * 2. ERC-8021 marker, schema ID, and code length integrity
 * 3. Preservation of original ABI calldata before suffix
 * 4. Strict prevention of duplicate suffix appending
 * 5. Coverage across all Base transaction paths (Registry writes, ERC-20 approve, Aerodrome BUY/SELL, Wagmi/Viem/Raw helpers)
 * 6. Complete isolation of Arc Testnet (5042002) and read-only eth_call paths
 * 7. End-to-end in-memory Viem walletClient transport serialization verification (zero real txs, zero signatures)
 */

import fs from 'fs'
import path from 'path'
import { Attribution } from 'ox/erc8021'
import {
  createWalletClient,
  custom,
  decodeFunctionData,
  encodeFunctionData,
  type Hex,
} from 'viem'
import { baseSepolia } from 'viem/chains'
import {
  BUILDER_CODE,
  ERC8021_MARKER,
  ERC8021_SCHEMA_ID,
  BASE_BUILDER_DATA_SUFFIX,
  BASE_ATTRIBUTION_CHAIN_IDS,
  isBaseAttributionChain,
  validateBuilderDataSuffix,
  getBaseBuilderDataSuffix,
  hasBuilderAttribution,
  appendBuilderAttribution,
  stripBuilderAttribution,
  withBaseBuilderWriteParams,
  getSendCallsAttributionCapabilities,
  toAttributedSendTransactionParams,
  applyAttributionToRawTransaction,
} from '../src/lib/web3/attribution'
import { STOCK_QUEST_PORTFOLIO_REGISTRY_ABI } from '../src/lib/web3/contracts'
import { BASE_SEPOLIA_CONFIG, ARC_TESTNET_CONFIG, viemArcTestnet } from '../src/lib/web3/networks'
import {
  buildExactApprovalTx,
  buildAerodromeBuyTx,
  buildAerodromeSellTx,
  AERODROME_ROUTER_ADDRESS,
  ERC20_APPROVE_ABI,
  AERODROME_ROUTER_SWAP_ABI,
} from '../src/lib/execution/transactionBuilder'
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
  BASE_USDC_ADDRESS,
} from '../src/lib/execution/types'

let passedCount = 0
let failedCount = 0

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`)
    passedCount++
  } else {
    console.error(`  ✗ FAIL: ${testName}${detail ? ` — ${detail}` : ''}`)
    failedCount++
  }
}

async function runTests() {
  console.log('======================================================================')
  console.log('StockQuest — Base Builder Code Attribution Verification (ERC-8021)')
  console.log(`Builder Code: ${BUILDER_CODE}`)
  console.log('======================================================================')

  const expectedEncodedString = '0x62635f3163387138676b330b0080218021802180218021802180218021'
  const sampleOwner = '0xf85085b73a4Ec4efE895B532Fe1560a06ff0d179' as const
  const sampleRegistry = '0xa0059dcdd16bb4dde28a7f4258f7b430bd61634f' as const
  const sampleHash = '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' as const
  const sampleStock = '0xb20000000000000000000078ee7ce2fe4908108c' as const

  // -------------------------------------------------------------------------
  // 1. Official Builder Identity & Suffix Encoding
  // -------------------------------------------------------------------------
  console.log('\n[1/8] Official Builder Identity & ERC-8021 Encoding:')
  assert(BUILDER_CODE === 'bc_1c8q8gk3', 'Builder Code is strictly bc_1c8q8gk3')

  const oxGenerated = Attribution.toDataSuffix({ codes: ['bc_1c8q8gk3'] })
  assert(
    BASE_BUILDER_DATA_SUFFIX === oxGenerated,
    'BASE_BUILDER_DATA_SUFFIX matches Attribution.toDataSuffix({ codes: ["bc_1c8q8gk3"] })'
  )
  assert(
    BASE_BUILDER_DATA_SUFFIX.toLowerCase() === expectedEncodedString,
    `Generated suffix matches Base Dashboard Encoded String (${expectedEncodedString})`
  )
  assert(
    validateBuilderDataSuffix(BASE_BUILDER_DATA_SUFFIX),
    'validateBuilderDataSuffix confirms valid ERC-8021 encoding'
  )

  // Verify exact ERC-8021 byte layout: [code ascii] + [length byte] + [schemaId byte] + [16-byte marker]
  const suffixWithoutPrefix = BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()
  const markerNoPrefix = ERC8021_MARKER.slice(2).toLowerCase()
  assert(
    markerNoPrefix === '80218021802180218021802180218021',
    'ERC-8021 16-byte marker is 8021 repeated 8 times'
  )
  assert(
    suffixWithoutPrefix.endsWith(markerNoPrefix),
    'ERC-8021 marker is present at the exact end of generated suffix'
  )
  const schemaIdHex = suffixWithoutPrefix.slice(
    suffixWithoutPrefix.length - markerNoPrefix.length - 2,
    suffixWithoutPrefix.length - markerNoPrefix.length
  )
  const lengthByteHex = suffixWithoutPrefix.slice(
    suffixWithoutPrefix.length - markerNoPrefix.length - 4,
    suffixWithoutPrefix.length - markerNoPrefix.length - 2
  )
  const codeHex = suffixWithoutPrefix.slice(
    0,
    suffixWithoutPrefix.length - markerNoPrefix.length - 4
  )
  assert(
    schemaIdHex === '00' && ERC8021_SCHEMA_ID === 0,
    `Schema ID byte is 0x00 (Canonical Registry Schema ${ERC8021_SCHEMA_ID})`
  )
  assert(
    parseInt(lengthByteHex, 16) === BUILDER_CODE.length && lengthByteHex === '0b',
    `Code length byte is 0x0b (${BUILDER_CODE.length} bytes)`
  )
  assert(
    Buffer.from(codeHex, 'hex').toString('ascii') === BUILDER_CODE,
    'ASCII payload decodes cleanly to bc_1c8q8gk3'
  )
  const roundTrip = Attribution.fromData(BASE_BUILDER_DATA_SUFFIX)
  assert(
    !!roundTrip && roundTrip.id === 0 && 'codes' in roundTrip && roundTrip.codes[0] === BUILDER_CODE,
    'Attribution.fromData round-trips back to { id: 0, codes: ["bc_1c8q8gk3"] }'
  )

  // -------------------------------------------------------------------------
  // 2. Network Scopes (Base 8453 & 84532 vs Arc Testnet 5042002)
  // -------------------------------------------------------------------------
  console.log('\n[2/8] Network Scoping Rules:')
  assert(
    BASE_ATTRIBUTION_CHAIN_IDS.includes(8453) && BASE_ATTRIBUTION_CHAIN_IDS.includes(84532),
    'BASE_ATTRIBUTION_CHAIN_IDS covers Base Mainnet (8453) and Base Sepolia (84532)'
  )
  assert(isBaseAttributionChain(BASE_MAINNET_CHAIN_ID), 'Base Mainnet (8453) enabled for attribution')
  assert(isBaseAttributionChain(BASE_SEPOLIA_CONFIG.chainId), 'Base Sepolia (84532) enabled for attribution')
  assert(!isBaseAttributionChain(ARC_TESTNET_CONFIG.chainId), 'Arc Testnet (5042002) excluded from Base attribution')
  assert(!isBaseAttributionChain(1), 'Ethereum Mainnet (1) excluded from Base attribution')
  assert(getBaseBuilderDataSuffix(8453) === BASE_BUILDER_DATA_SUFFIX, 'getBaseBuilderDataSuffix returns suffix for 8453')
  assert(getBaseBuilderDataSuffix(84532) === BASE_BUILDER_DATA_SUFFIX, 'getBaseBuilderDataSuffix returns suffix for 84532')
  assert(getBaseBuilderDataSuffix(5042002) === undefined, 'getBaseBuilderDataSuffix returns undefined for Arc Testnet (5042002)')

  // -------------------------------------------------------------------------
  // 3. Calldata Preservation & Duplicate Prevention
  // -------------------------------------------------------------------------
  console.log('\n[3/8] Calldata Preservation & Duplicate Suffix Protection:')
  const sampleRegisterCalldata = encodeFunctionData({
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    functionName: 'registerPortfolio',
    args: ['portfolio-alpha', sampleHash],
  })

  const attributedOnce = appendBuilderAttribution(sampleRegisterCalldata, BASE_SEPOLIA_CHAIN_ID)
  assert(
    attributedOnce.startsWith(sampleRegisterCalldata),
    'Original ABI function selector & arguments remain completely intact before suffix'
  )
  assert(
    attributedOnce.toLowerCase().endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()),
    'Attributed calldata terminates with exact Base Builder ERC-8021 suffix'
  )
  assert(
    hasBuilderAttribution(attributedOnce),
    'hasBuilderAttribution detects ERC-8021 suffix on attributed calldata'
  )
  assert(
    !hasBuilderAttribution(sampleRegisterCalldata),
    'hasBuilderAttribution returns false on unattributed calldata'
  )

  const attributedTwice = appendBuilderAttribution(attributedOnce, BASE_SEPOLIA_CHAIN_ID)
  assert(
    attributedTwice === attributedOnce && attributedTwice.length === attributedOnce.length,
    'Calling appendBuilderAttribution twice never appends a duplicate suffix'
  )

  const markerOccurrences = attributedTwice.toLowerCase().split(markerNoPrefix).length - 1
  assert(markerOccurrences === 1, 'ERC-8021 marker appears strictly once in calldata')

  const stripped = stripBuilderAttribution(attributedOnce)
  assert(
    stripped === sampleRegisterCalldata,
    'stripBuilderAttribution recovers exact original calldata for Wagmi/Viem sendTransaction deduplication'
  )

  // Decode original ABI args directly from attributed calldata
  const decodedRegister = decodeFunctionData({
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    data: attributedOnce,
  })
  assert(
    decodedRegister.functionName === 'registerPortfolio' &&
      decodedRegister.args[0] === 'portfolio-alpha' &&
      decodedRegister.args[1] === sampleHash,
    'ABI decodeFunctionData on attributed calldata recovers exact functionName & arguments'
  )

  // -------------------------------------------------------------------------
  // 4. Execution Transaction Builders (Approval, Aerodrome BUY & SELL)
  // -------------------------------------------------------------------------
  console.log('\n[4/8] Execution Transaction Builders (ERC-20 Approve & Aerodrome Swaps):')
  const approvalTx = buildExactApprovalTx({
    tokenAddress: BASE_USDC_ADDRESS,
    spenderAddress: AERODROME_ROUTER_ADDRESS,
    exactAmountRaw: 100_000_000n,
    chainId: BASE_SEPOLIA_CHAIN_ID,
    tokenSymbol: 'USDC',
  })
  assert(
    approvalTx.data.startsWith('0x095ea7b3') && hasBuilderAttribution(approvalTx.data),
    'buildExactApprovalTx preserves 0x095ea7b3 approve selector and appends ERC-8021 suffix'
  )
  const decodedApprove = decodeFunctionData({
    abi: ERC20_APPROVE_ABI,
    data: approvalTx.data,
  })
  assert(
    decodedApprove.functionName === 'approve' &&
      decodedApprove.args[0].toLowerCase() === AERODROME_ROUTER_ADDRESS.toLowerCase() &&
      decodedApprove.args[1] === 100_000_000n,
    'Approval calldata preserves exact spender address and raw approval amount'
  )

  const buyTx = buildAerodromeBuyTx({
    stockAddress: sampleStock,
    usdcAmountInRaw: 50_000_000n,
    minStockOutRaw: 30_000_000n,
    recipient: sampleOwner,
    chainId: BASE_SEPOLIA_CHAIN_ID,
    stockSymbol: 'NVDAc',
  })
  assert(
    buyTx.data.startsWith('0xf41766d8') && hasBuilderAttribution(buyTx.data),
    'buildAerodromeBuyTx preserves 0xf41766d8 swap selector and appends ERC-8021 suffix'
  )
  const decodedBuy = decodeFunctionData({
    abi: AERODROME_ROUTER_SWAP_ABI,
    data: buyTx.data,
  })
  assert(
    decodedBuy.functionName === 'swapExactTokensForTokens' &&
      decodedBuy.args[0] === 50_000_000n &&
      decodedBuy.args[1] === 30_000_000n &&
      decodedBuy.args[3].toLowerCase() === sampleOwner.toLowerCase(),
    'Aerodrome BUY calldata preserves exact amounts, route, and recipient'
  )

  const sellTx = buildAerodromeSellTx({
    stockAddress: sampleStock,
    stockAmountInRaw: 100_000_000n,
    minUsdcOutRaw: 140_000_000n,
    recipient: sampleOwner,
    chainId: BASE_SEPOLIA_CHAIN_ID,
    stockSymbol: 'NVDAc',
  })
  assert(
    sellTx.data.startsWith('0xf41766d8') && hasBuilderAttribution(sellTx.data),
    'buildAerodromeSellTx preserves 0xf41766d8 swap selector and appends ERC-8021 suffix'
  )

  // Verify toAttributedSendTransactionParams deduplicates data + passes dataSuffix
  const sendTxParams = toAttributedSendTransactionParams(buyTx, BASE_SEPOLIA_CHAIN_ID)
  assert(
    !hasBuilderAttribution(sendTxParams.data) &&
      sendTxParams.dataSuffix === BASE_BUILDER_DATA_SUFFIX &&
      sendTxParams.to === buyTx.to &&
      sendTxParams.value === buyTx.value,
    'toAttributedSendTransactionParams prepares clean data + dataSuffix without duplication'
  )

  // -------------------------------------------------------------------------
  // 5. Wagmi / Raw / SendCalls Helpers & Arc Testnet Isolation
  // -------------------------------------------------------------------------
  console.log('\n[5/8] Wagmi, EIP-5792 sendCalls & Raw Wallet Helpers + Arc Isolation:')
  const baseWriteParams = withBaseBuilderWriteParams(
    {
      address: sampleRegistry,
      functionName: 'registerPortfolio',
    },
    BASE_SEPOLIA_CONFIG.chainId
  )
  assert(
    baseWriteParams.dataSuffix === BASE_BUILDER_DATA_SUFFIX,
    'withBaseBuilderWriteParams attaches dataSuffix on Base Sepolia (84532)'
  )

  const arcWriteParams = withBaseBuilderWriteParams(
    {
      address: sampleRegistry,
      functionName: 'registerPortfolio',
    },
    ARC_TESTNET_CONFIG.chainId
  )
  assert(
    !('dataSuffix' in arcWriteParams) || arcWriteParams.dataSuffix === undefined,
    'withBaseBuilderWriteParams does NOT attach dataSuffix on Arc Testnet (5042002)'
  )

  const arcCalldata = appendBuilderAttribution(sampleRegisterCalldata, ARC_TESTNET_CONFIG.chainId)
  assert(
    arcCalldata === sampleRegisterCalldata && !hasBuilderAttribution(arcCalldata),
    'appendBuilderAttribution leaves Arc Testnet calldata byte-for-byte identical'
  )

  const baseCaps = getSendCallsAttributionCapabilities(BASE_MAINNET_CHAIN_ID)
  assert(
    baseCaps?.dataSuffix.value === BASE_BUILDER_DATA_SUFFIX && baseCaps?.dataSuffix.optional === true,
    'getSendCallsAttributionCapabilities returns ERC-5792 capability object for Base Mainnet'
  )
  assert(
    getSendCallsAttributionCapabilities(ARC_TESTNET_CONFIG.chainId) === undefined,
    'getSendCallsAttributionCapabilities returns undefined for Arc Testnet'
  )

  const rawBaseTx = applyAttributionToRawTransaction(
    {
      to: sampleRegistry,
      data: sampleRegisterCalldata,
      value: '0x0',
      chainId: '0x14a34', // 84532 hex
    }
  )
  assert(
    rawBaseTx.data?.toLowerCase().endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()) === true &&
      rawBaseTx.to === sampleRegistry &&
      rawBaseTx.value === '0x0',
    'applyAttributionToRawTransaction appends suffix on hex chainId 0x14a34 while preserving to & value'
  )

  const rawArcTx = applyAttributionToRawTransaction(
    {
      to: sampleRegistry,
      data: sampleRegisterCalldata,
      value: '0x0',
      chainId: ARC_TESTNET_CONFIG.chainId,
    }
  )
  assert(
    rawArcTx.data === sampleRegisterCalldata,
    'applyAttributionToRawTransaction leaves Arc Testnet raw tx untouched'
  )

  // -------------------------------------------------------------------------
  // 6. End-to-End Viem WalletClient Serialization (In-Memory Mock Transport)
  // -------------------------------------------------------------------------
  console.log('\n[6/8] In-Memory Viem WalletClient Serialization Verification (No Real Tx):')
  interface CapturedRpcCall {
    method: string
    params: { data?: Hex }[]
  }
  const capturedRpcCalls: CapturedRpcCall[] = []

  const mockTransport = custom({
    async request({ method, params }) {
      capturedRpcCalls.push({
        method,
        params: (Array.isArray(params) ? params : [params]) as { data?: Hex }[],
      })
      if (method === 'eth_chainId') return '0x14a34' // 84532
      if (method === 'eth_accounts') return [sampleOwner]
      if (method === 'eth_sendTransaction' || method === 'wallet_sendTransaction') {
        return '0x9999999999999999999999999999999999999999999999999999999999999999'
      }
      throw new Error(`Unexpected RPC method in mock transport: ${method}`)
    },
  })

  const mockBaseWalletClient = createWalletClient({
    account: sampleOwner,
    chain: baseSepolia,
    transport: mockTransport,
  })

  // Test writeContract for registerPortfolio
  await mockBaseWalletClient.writeContract({
    address: sampleRegistry,
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    functionName: 'registerPortfolio',
    args: ['strat-attr-1', sampleHash],
    dataSuffix: getBaseBuilderDataSuffix(BASE_SEPOLIA_CONFIG.chainId),
  })

  const registerRpc = capturedRpcCalls.find(
    (c) => c.method === 'eth_sendTransaction' || c.method === 'wallet_sendTransaction'
  )
  const registerTxData = registerRpc?.params[0]?.data as Hex | undefined
  assert(
    !!registerTxData &&
      registerTxData.toLowerCase().endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()) &&
      registerTxData.toLowerCase().split(markerNoPrefix).length - 1 === 1,
    'Viem writeContract(registerPortfolio) serializes eth_sendTransaction with exact single ERC-8021 suffix'
  )

  // Test writeContract for updatePortfolio
  capturedRpcCalls.length = 0
  await mockBaseWalletClient.writeContract({
    address: sampleRegistry,
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    functionName: 'updatePortfolio',
    args: ['strat-attr-1', sampleHash],
    dataSuffix: getBaseBuilderDataSuffix(BASE_SEPOLIA_CONFIG.chainId),
  })
  const updateRpc = capturedRpcCalls.find(
    (c) => c.method === 'eth_sendTransaction' || c.method === 'wallet_sendTransaction'
  )
  const updateTxData = updateRpc?.params[0]?.data as Hex | undefined
  assert(
    !!updateTxData &&
      updateTxData.toLowerCase().endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()) &&
      updateTxData.toLowerCase().split(markerNoPrefix).length - 1 === 1,
    'Viem writeContract(updatePortfolio) serializes eth_sendTransaction with exact single ERC-8021 suffix'
  )

  // Test sendTransaction using toAttributedSendTransactionParams (no duplicate suffix!)
  capturedRpcCalls.length = 0
  await mockBaseWalletClient.sendTransaction(
    toAttributedSendTransactionParams(buyTx, BASE_SEPOLIA_CONFIG.chainId)
  )
  const swapRpc = capturedRpcCalls.find(
    (c) => c.method === 'eth_sendTransaction' || c.method === 'wallet_sendTransaction'
  )
  const swapTxData = swapRpc?.params[0]?.data as Hex | undefined
  assert(
    !!swapTxData &&
      swapTxData.startsWith('0xf41766d8') &&
      swapTxData.toLowerCase().endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()) &&
      swapTxData.toLowerCase().split(markerNoPrefix).length - 1 === 1,
    'Viem sendTransaction(buyTx) serializes eth_sendTransaction with exact single ERC-8021 suffix (no duplication)'
  )

  // Test Arc Testnet walletClient omits Base attribution completely
  const arcRpcCalls: CapturedRpcCall[] = []
  const mockArcClient = createWalletClient({
    account: sampleOwner,
    chain: viemArcTestnet,
    transport: custom({
      async request({ method, params }) {
        arcRpcCalls.push({
          method,
          params: (Array.isArray(params) ? params : [params]) as { data?: Hex }[],
        })
        if (method === 'eth_chainId') return '0x4cef52'
        if (method === 'eth_sendTransaction' || method === 'wallet_sendTransaction') {
          return '0x8888888888888888888888888888888888888888888888888888888888888888'
        }
        throw new Error(`Unexpected Arc RPC call: ${method}`)
      },
    }),
  })
  const arcSuffix = getBaseBuilderDataSuffix(ARC_TESTNET_CONFIG.chainId)
  await mockArcClient.writeContract({
    address: sampleRegistry,
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    functionName: 'registerPortfolio',
    args: ['arc-strat-1', sampleHash],
    ...(arcSuffix ? { dataSuffix: arcSuffix } : {}),
  })
  const arcSendRpc = arcRpcCalls.find(
    (c) => c.method === 'eth_sendTransaction' || c.method === 'wallet_sendTransaction'
  )
  const arcTxData = arcSendRpc?.params[0]?.data as Hex | undefined
  assert(
    !!arcTxData && !hasBuilderAttribution(arcTxData),
    'Arc Testnet (5042002) writeContract emits ZERO Base Builder attribution bytes'
  )

  // -------------------------------------------------------------------------
  // 7. Source Integration Audit (All Identified Frontend Paths)
  // -------------------------------------------------------------------------
  console.log('\n[7/8] Frontend Source Path Integration Verification:')
  const saveModalSrc = fs.readFileSync(
    path.resolve('src/components/portfolio/SaveOnchainModal.tsx'),
    'utf8'
  )
  assert(
    saveModalSrc.includes('getBaseBuilderDataSuffix') &&
      saveModalSrc.includes('writeContractAsync') &&
      saveModalSrc.includes('dataSuffix'),
    'SaveOnchainModal.tsx passes getBaseBuilderDataSuffix directly to writeContractAsync'
  )

  const execCenterSrc = fs.readFileSync(
    path.resolve('src/components/execution/ExecutionCenter.tsx'),
    'utf8'
  )
  assert(
    execCenterSrc.includes('useSendTransaction') &&
      execCenterSrc.includes('toAttributedSendTransactionParams') &&
      execCenterSrc.includes('sendTransactionAsync'),
    'ExecutionCenter.tsx wires sendTransactionAsync with toAttributedSendTransactionParams'
  )

  const txBuilderSrc = fs.readFileSync(
    path.resolve('src/lib/execution/transactionBuilder.ts'),
    'utf8'
  )
  assert(
    txBuilderSrc.includes('appendBuilderAttribution'),
    'transactionBuilder.ts applies appendBuilderAttribution to ERC-20 approve and Aerodrome BUY/SELL calldata'
  )

  // -------------------------------------------------------------------------
  // 8. Read-Only Path Safety Verification
  // -------------------------------------------------------------------------
  console.log('\n[8/8] Read-Only RPC Call (eth_call / readContract) Purity Check:')
  const simEngineSrc = fs.readFileSync(
    path.resolve('src/lib/execution/simulationEngine.ts'),
    'utf8'
  )
  assert(
    !simEngineSrc.includes('dataSuffix') && !simEngineSrc.includes('attribution'),
    'simulationEngine.ts read-only eth_call simulation does NOT inject attribution'
  )

  const b20ReaderSrc = fs.readFileSync(
    path.resolve('src/lib/baseStocks/b20Reader.ts'),
    'utf8'
  )
  assert(
    !b20ReaderSrc.includes('dataSuffix') && !b20ReaderSrc.includes('attribution'),
    'b20Reader.ts read-only B20 RPC calls do NOT inject attribution'
  )

  const walletChainMgrSrc = fs.readFileSync(
    path.resolve('src/lib/execution/walletChainManager.ts'),
    'utf8'
  )
  assert(
    !walletChainMgrSrc.includes('dataSuffix') && !walletChainMgrSrc.includes('attribution'),
    'walletChainManager.ts read-only balance/allowance reads do NOT inject attribution'
  )

  console.log('\n======================================================================')
  console.log(`Attribution Test Suite Result: ${passedCount} PASSED, ${failedCount} FAILED`)
  console.log('======================================================================')

  if (failedCount > 0) {
    process.exit(1)
  }
}

runTests().catch((err) => {
  console.error('Attribution test suite crashed:', err)
  process.exit(1)
})
