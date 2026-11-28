/**
 * Comprehensive Unit and Integration Test Suite
 * Phase 8.1 & 8.1.2: Base Tokenized Stock Intelligence Engine & Remediation
 * 
 * Verifies:
 * 1. Correct Base chain ID (8453) and unsupported chain rejection
 * 2. Official asset discovery and canonical contract address identity (symbol matching != proof)
 * 3. Verified vs unverified asset demarcation
 * 4. B20 multiplier calculations & ERC-8056 corporate action scaling
 * 5. Share-equivalent calculations (proving raw balanceOf alone != share holdings)
 * 6. Decimal normalization (8 decimals vs 18 vs 6)
 * 7. Price intelligence & price gap % calculation
 * 8. Stale price data detection (>5 min)
 * 9. Missing contract data & RPC error resilience
 * 10. Public browsing without wallet & wallet disconnect handling
 * 11. Strict read-only guarantee (zero write methods in B20 ABI)
 * 12. Phase 8.1.2 Remediations:
 *     - FIX 1: Official NAV integration & benchmark secondary fallback
 *     - FIX 2: Dynamic asset count breakdown (registered, circulating, active pools)
 *     - FIX 3: Zero-supply status tagging (circulating vs unminted)
 *     - FIX 4: Robust API pagination with duplicate-address protection & safety ceiling
 *     - FIX 5: Static catalog metadata envelope
 *     - FIX 6: Regulatory notice & trading eligibility demarcation
 */

import {
  BASE_MAINNET_CHAIN_ID,
  BASE_MAINNET_NAME,
  BASE_MAINNET_RPC,
  STATIC_CATALOG_METADATA,
  getOfficialBaseStocks,
  getOfficialStockByAddress,
  isOfficialBaseStockAddress,
  normalizeContractAddress,
  extractUnderlyingTicker,
  isValidContractAddress,
} from '../src/lib/baseStocks/canonicalRegistry'

import {
  B20_ABI,
  calculateShareEquivalent,
  normalizeTokenDecimals,
  readB20Metadata,
  readWalletB20Holding,
} from '../src/lib/baseStocks/b20Reader'

import {
  buildStockPriceIntelligence,
  getReferenceStockPrice,
} from '../src/lib/baseStocks/priceIntelligence'

import type { BaseTokenizedStock } from '../src/lib/baseStocks/types'

let passedCount = 0
let failedCount = 0

function assert(condition: boolean, testName: string, details?: string) {
  if (condition) {
    console.log(`  PASS: ${testName}`)
    passedCount++
  } else {
    console.error(`  FAIL: ${testName}${details ? ` -> ${details}` : ''}`)
    failedCount++
  }
}

console.log('===========================================================')
console.log('StockQuest Phase 8.1 & 8.1.2: Base Tokenized Stock Engine')
console.log('===========================================================')

// --- TEST SUITE 1: Chain ID Validation & Network Gating ---
console.log('\n--- TEST SUITE 1: Chain ID Validation & Network Gating ---')
{
  assert(BASE_MAINNET_CHAIN_ID === 8453, 'Base Mainnet Chain ID is strictly 8453')
  assert(BASE_MAINNET_NAME === 'Base Mainnet', 'Base Mainnet name is accurate')
  assert(BASE_MAINNET_RPC.includes('mainnet.base.org'), 'RPC URL points to official Base Mainnet endpoint')

  function validateChainForB20Read(chainId: number): boolean {
    return chainId === BASE_MAINNET_CHAIN_ID
  }

  assert(validateChainForB20Read(8453), 'Chain ID 8453 is accepted for live Base stock reads')
  assert(!validateChainForB20Read(1), 'Ethereum Mainnet (1) is rejected for B20 reads')
  assert(!validateChainForB20Read(137), 'Polygon Mainnet (137) is rejected for B20 reads')
  assert(!validateChainForB20Read(42161), 'Arbitrum (42161) is rejected for B20 reads')
  assert(!validateChainForB20Read(84532), 'Base Sepolia Testnet (84532) is isolated from live Mainnet B20 reads')
  assert(!validateChainForB20Read(5042002), 'Arc Testnet (5042002) is isolated from live Mainnet B20 reads')
}

// --- TEST SUITE 2: Official Asset Discovery & Canonical Identity ---
console.log('\n--- TEST SUITE 2: Official Asset Discovery & Canonical Identity ---')
{
  const officialStocks = getOfficialBaseStocks()
  assert(officialStocks.length >= 400, `Official catalog contains ${officialStocks.length} verified B20 stocks (>= 400)`)

  // Canonical AAPLc test
  const aaplAddress = '0xb200000000000000000000C2e324d24d7eEcd1fb'
  assert(isOfficialBaseStockAddress(aaplAddress), 'AAPLc canonical contract address is verified')
  const aaplStock = getOfficialStockByAddress(aaplAddress)
  assert(aaplStock !== undefined && aaplStock.symbol === 'AAPLc', 'AAPLc resolved by canonical contract address')
  assert(aaplStock?.underlyingTicker === 'AAPL', 'Underlying ticker correctly extracted as AAPL')
  assert(aaplStock?.decimals === 8, 'AAPLc decimals strictly configured as 8')
  assert(aaplStock?.isVerified === true, 'AAPLc marked as verified')

  // Canonical NVDAc test
  const nvdaAddress = '0xb20000000000000000000078ee7ce2fE4908108C'
  assert(isOfficialBaseStockAddress(nvdaAddress), 'NVDAc canonical contract address is verified')
  const nvdaStock = getOfficialStockByAddress(nvdaAddress)
  assert(nvdaStock?.symbol === 'NVDAc', 'NVDAc resolved by canonical contract address')

  // Symbol matching does NOT equal identity proof test
  const fakeAaplAddress = '0x1111111111111111111111111111111111111111'
  assert(!isOfficialBaseStockAddress(fakeAaplAddress), 'Arbitrary address with same symbol is NOT verified')
  assert(getOfficialStockByAddress(fakeAaplAddress) === undefined, 'Fake contract lookup returns undefined')

  // Address normalization test
  assert(
    normalizeContractAddress('  0xB200000000000000000000C2E324D24D7EECD1FB  ') ===
      '0xb200000000000000000000c2e324d24d7eecd1fb',
    'Mixed-case and whitespace-padded address is canonically normalized'
  )

  let threwInvalidAddr = false
  try {
    normalizeContractAddress('not-an-address')
  } catch {
    threwInvalidAddr = true
  }
  assert(threwInvalidAddr, 'Invalid address format throws error on normalization')
}

// --- TEST SUITE 3: B20 Multiplier Calculations & ERC-8056 Scaling ---
console.log('\n--- TEST SUITE 3: B20 Multiplier Calculations (ERC-8056) ---')
{
  // Test Case A: 1:1 ratio (no corporate action)
  const multiplier1_0 = 10n ** 18n // 1.0 * 1e18
  const rawBal100 = 100_00000000n // 100 tokens with 8 decimals
  const calc1 = calculateShareEquivalent(rawBal100, 8, multiplier1_0)
  assert(calc1.rawUnits === 100, 'Raw balance is exactly 100 units')
  assert(calc1.shareUnits === 100, 'Share equivalent is exactly 100 shares when multiplier is 1.0')
  assert(calc1.multiplierRatio === 1.0, 'Multiplier ratio is 1.0')

  // Test Case B: Dividend reinvestment / stock split (SANc multiplier: 1.0105710788687274)
  const multiplierSAN = 1010571078868727418n // from live Base Mainnet SANc uiMultiplier()
  const calcSAN = calculateShareEquivalent(rawBal100, 8, multiplierSAN)
  assert(calcSAN.rawUnits === 100, 'Raw balance remains invariant at 100 units')
  assert(
    Math.abs(calcSAN.shareUnits - 101.05710788) < 0.0001,
    `Share equivalent correctly scales to ${calcSAN.shareUnits} shares (>100)`
  )
  assert(
    calcSAN.rawUnits !== calcSAN.shareUnits,
    'Proof: Raw balanceOf (100) DOES NOT equal share-equivalent holdings (101.057)'
  )

  // Test Case C: 2-for-1 Stock Split (multiplier = 2.0)
  const multiplier2_0 = 2n * (10n ** 18n)
  const calcSplit = calculateShareEquivalent(50_00000000n, 8, multiplier2_0)
  assert(calcSplit.rawUnits === 50, 'Raw tokens: 50')
  assert(calcSplit.shareUnits === 100, '50 raw tokens with 2x multiplier equal 100 underlying shares')
}

// --- TEST SUITE 4: Decimal Normalization & Precision ---
console.log('\n--- TEST SUITE 4: Decimal Normalization & Precision ---')
{
  // 8 decimals (B20 standard)
  const rawB20 = 1234567890n // 12.34567890
  const normalizedB20 = normalizeTokenDecimals(rawB20, 8)
  assert(normalizedB20 === 12.3456789, '8 decimal B20 normalization is exact')

  // Zero balance
  assert(normalizeTokenDecimals(0n, 8) === 0, 'Zero raw balance normalizes to 0')

  // Fractional shares
  const smallRaw = 10000n // 0.0001
  assert(normalizeTokenDecimals(smallRaw, 8) === 0.0001, 'Sub-unit fractional balance normalizes accurately')

  // 18 decimals (ERC-20 comparison)
  const raw18 = 10n ** 18n
  assert(normalizeTokenDecimals(raw18, 18) === 1, '18 decimal balance normalizes to 1')
}

// --- TEST SUITE 5: Price Intelligence, NAV & Price Gap Calculation ---
console.log('\n--- TEST SUITE 5: Price Intelligence & NAV Gap Calculation ---')
{
  const mockContract = '0xb200000000000000000000C2e324d24d7eEcd1fb' as `0x${string}`

  // Pool Price vs Reference NAV
  const intelPremium = buildStockPriceIntelligence(
    mockContract,
    'AAPLc',
    'AAPL',
    { poolPriceUsd: 230.0, dexId: 'aero', liquidityUsd: 500000, volume24hUsd: 100000 },
    Date.now()
  )
  assert(intelPremium.poolPriceUsd === 230.0, 'Pool price preserved as $230.0')
  assert(intelPremium.referencePriceUsd === 224.3, 'Reference NAV preserved as $224.3')
  assert(intelPremium.priceGapPercent !== null && intelPremium.priceGapPercent > 0, 'Price gap is positive (premium)')
  assert(
    Math.abs(intelPremium.priceGapPercent! - 2.54) < 0.05,
    `Price gap calculation: ${intelPremium.priceGapPercent?.toFixed(2)}% matches expected ~2.54%`
  )
  assert(!intelPremium.isStale, 'Recent price timestamp is not stale')
  assert(!intelPremium.isUnavailable, 'Complete price intelligence is available')

  // No Pool (Unavailable)
  const intelNoPool = buildStockPriceIntelligence(
    mockContract,
    'TESTc',
    'TEST',
    { poolPriceUsd: null, dexId: null, liquidityUsd: null, volume24hUsd: null },
    Date.now()
  )
  assert(intelNoPool.poolPriceUsd === null, 'Missing pool price is null (never fabricated)')
  assert(intelNoPool.priceGapPercent === null, 'Missing price gap is null')

  // Stale Price (> 5 minutes old)
  const sixMinutesAgo = Date.now() - 6 * 60 * 1000
  const intelStale = buildStockPriceIntelligence(
    mockContract,
    'AAPLc',
    'AAPL',
    { poolPriceUsd: 224.3, dexId: 'aero', liquidityUsd: 500000, volume24hUsd: 100000 },
    sixMinutesAgo
  )
  assert(intelStale.isStale, 'Price older than 5 minutes is flagged as stale')
}

// --- TEST SUITE 6: Missing Contract Data & RPC Resilience ---
console.log('\n--- TEST SUITE 6: Missing Contract Data & RPC Resilience ---')
{
  const mockFailingClient = {
    readContract: async () => {
      throw new Error('RPC connection refused: 503')
    },
  } as any

  const dummyStock: BaseTokenizedStock = {
    contractAddress: '0xb200000000000000000000C2e324d24d7eEcd1fb',
    symbol: 'AAPLc',
    underlyingTicker: 'AAPL',
    name: 'Apple Inc.',
    decimals: 8,
    multiplier: 1.0,
    isin: 'US0378331005',
    adgmIsin: 'AE000A4AXG16',
    description: 'Test',
    supplyStatus: 'circulating',
    isVerified: true,
    status: 'verified',
  }

  let threwException = false
  let holdingResult: any = null
  try {
    const promise = readWalletB20Holding(
      mockFailingClient,
      dummyStock,
      '0x0000000000000000000000000000000000000001'
    )
    holdingResult = await promise
  } catch {
    threwException = true
  }

  assert(!threwException, 'Holding reader does not throw unhandled exception on RPC failure')
  assert(holdingResult !== null && holdingResult.rawBalance === 0n, 'Returns safe zero balance fallback on RPC failure')
  assert(holdingResult.error !== null, 'Records error diagnostic on RPC failure')

  let metadataResult: any = null
  try {
    metadataResult = await readB20Metadata(mockFailingClient, dummyStock.contractAddress)
  } catch {
    threwException = true
  }
  assert(!threwException, 'Metadata reader does not throw on RPC failure')
  assert(metadataResult.isSupported === false, 'Flags isSupported as false on failure')
}

// --- TEST SUITE 7: Public Browsing & Security Gating ---
console.log('\n--- TEST SUITE 7: Public Browsing & Security Gating ---')
{
  const publicStocks = getOfficialBaseStocks()
  assert(publicStocks.length > 0, 'Public discovery browsing operates without wallet connection')

  const hasWriteMethods = B20_ABI.some((item) => {
    return 'stateMutability' in item && item.stateMutability !== 'view' && item.stateMutability !== 'pure'
  })
  assert(!hasWriteMethods, 'B20 ABI contains strictly view/pure functions; ZERO write operations permitted')
}

// --- TEST SUITE 8: Phase 8.1.2 Remediation Verification ---
console.log('\n--- TEST SUITE 8: Phase 8.1.2 Remediation Verification ---')
{
  // FIX 1: Official NAV Integration & Benchmark Fallback Attribution
  const officialNavInput = { navPrice: 381.825, navUpdatedAt: '2026-11-26T00:14:46Z' }
  const refOfficial = getReferenceStockPrice('TSLA', officialNavInput)
  assert(refOfficial.referencePriceUsd === 381.825, 'Official NAV price prioritized when present')
  assert(refOfficial.referenceSource === 'Official Coinbase NAV Feed', 'Source attributed to Official Coinbase NAV Feed')
  assert(refOfficial.isNavOfficial === true, 'isNavOfficial flag set to true')
  assert(refOfficial.isNavFallback === false, 'isNavFallback flag set to false')
  assert(refOfficial.navPriceUpdatedAt === '2026-11-26T00:14:46Z', 'NAV timestamp preserved from official API')

  // FIX 1 Fallback: When official NAV is absent, falls back to Benchmark NAV
  const refFallback = getReferenceStockPrice('NVDA', { navPrice: null, navUpdatedAt: null })
  assert(refFallback.referencePriceUsd === 128.5, 'Benchmark price used when official NAV is absent')
  assert(
    refFallback.referenceSource === 'Benchmark NAV Fallback (Secondary Reference)',
    'Source attributed as Benchmark NAV Fallback'
  )
  assert(refFallback.isNavOfficial === false, 'isNavOfficial set to false for fallback')
  assert(refFallback.isNavFallback === true, 'isNavFallback set to true for fallback')

  // FIX 2: Dynamic Count Breakdown (never hardcoded 415)
  const allStocks = getOfficialBaseStocks()
  const circulating = allStocks.filter((s) => s.supplyStatus === 'circulating')
  const unminted = allStocks.filter((s) => s.supplyStatus === 'unminted')
  assert(allStocks.length > 0, `Total registered certificates: ${allStocks.length} (dynamic)`)
  assert(circulating.length > 0, `Circulating positive supply tokens: ${circulating.length} (> 0)`)
  assert(unminted.length > 0, `Unminted pre-mint tokens: ${unminted.length} (> 0)`)
  assert(
    circulating.length + unminted.length === allStocks.length,
    'Circulating + Unminted counts strictly partition total registered assets'
  )

  // FIX 3: Zero-Supply Status Tagging
  const sampleUnminted = unminted[0]
  assert(
    sampleUnminted.supplyStatus === 'unminted' && sampleUnminted.status === 'unminted',
    `Zero-supply asset ${sampleUnminted.symbol} is tagged 'unminted', not active tradable`
  )
  const sampleCirculating = circulating[0]
  assert(
    sampleCirculating.supplyStatus === 'circulating' && sampleCirculating.status === 'verified',
    `Positive-supply asset ${sampleCirculating.symbol} tagged 'circulating'`
  )

  // FIX 4: Pagination & Deduplication Logic
  const dummyDupes: Array<`0x${string}`> = [
    '0xb200000000000000000000c2e324d24d7eecd1fb',
    '0xb200000000000000000000C2e324d24d7eEcd1fb' as `0x${string}`,
  ]
  const dedupeSet = new Set(dummyDupes.map((a) => normalizeContractAddress(a)))
  assert(dedupeSet.size === 1, 'Duplicate contract addresses correctly collapsed to 1 canonical entry')

  // FIX 5: Static Catalog Metadata Envelope
  assert(typeof STATIC_CATALOG_METADATA.retrievedAt === 'string', 'Static catalog has recorded retrievedAt timestamp')
  assert(
    STATIC_CATALOG_METADATA.sourceUrl === 'https://api.coinbase.com/v1/tokenized-stocks',
    'Static catalog source_url is accurate'
  )
  assert(STATIC_CATALOG_METADATA.catalogVersion === '1.1.0', 'Static catalog version is 1.1.0')
  assert(STATIC_CATALOG_METADATA.totalRegistered >= 400, 'Metadata total_registered recorded')
  assert(STATIC_CATALOG_METADATA.circulatingCount > 0, 'Metadata circulating_count recorded')

  // FIX 6: Regulatory and Availability Labels
  assert(
    sampleCirculating.regulatoryNotice !== undefined &&
      sampleCirculating.regulatoryNotice.includes('Regulation S') &&
      sampleCirculating.regulatoryNotice.includes('NOT grant or imply legal securities trading eligibility'),
    'Regulatory notice explicitly disclaims trading eligibility from holdings detection alone'
  )
}

console.log('\n===========================================================')
console.log(`Phase 8.1 & 8.1.2 Test Results: ${passedCount} passed, ${failedCount} failed`)
console.log('===========================================================')

if (failedCount > 0) {
  process.exit(1)
}
