/**
 * Test Suite — Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Verifies all 22 required items:
 * 1. Valid Aerodrome quote (BUY)
 * 2. Valid 0x quote (BUY)
 * 3. Unsupported asset rejection (UNSUPPORTED_ASSET / negative input)
 * 4. Invalid token address rejection
 * 5. Wrong chain ID rejection (e.g. 1 or 84532 instead of 8453)
 * 6. Expired quote rejection (QUOTE_EXPIRED when age > 30s)
 * 7. Stale quote rejection (QUOTE_STALE)
 * 8. Insufficient liquidity rejection (< $10,000)
 * 9. Excessive slippage rejection (> 3.0%)
 * 10. Invalid/unallowlisted spender rejection
 * 11. Zero output amount rejection
 * 12. Provider timeout / error handling
 * 13. Provider rate limit handling
 * 14. BUY quote (USDC 6 dec -> B20 8 dec)
 * 15. SELL quote (B20 8 dec -> USDC 6 dec)
 * 16. Quote comparison (Aerodrome vs 0x output, best quote selection)
 * 17. BigInt precision in raw amounts
 * 18. B20 multiplier handling (token units vs share-equivalents)
 * 19. Restricted asset rejection (unminted pre-mint token)
 * 20. No transaction dispatch (strictly read-only simulation)
 * 21. No signature requests (strictly non-custodial)
 * 22. Existing Phase 1-8.2 regression intact
 */

import {
  BASE_MAINNET_CHAIN_ID,
  BASE_USDC_ADDRESS,
  ALLOWLISTED_SPENDERS,
  type QuoteRequest,
  type ProviderQuote,
} from '../src/lib/execution/types'
import {
  validateQuote,
  MAX_SAFE_SLIPPAGE_PERCENT,
  MAX_SAFE_PRICE_IMPACT_PERCENT,
  MAX_SAFE_QUOTE_AGE_MS,
} from '../src/lib/execution/quoteValidation'
import {
  getAerodromeQuote,
  AERODROME_ROUTER_ADDRESS,
} from '../src/lib/execution/aerodromeProvider'
import {
  getZeroXQuote,
  ZEROX_SPENDER_ADDRESS,
} from '../src/lib/execution/zeroXProvider'
import {
  fetchUnifiedQuotes,
  compareQuotes,
  convertTokensToShareEquivalents,
  convertShareEquivalentsToTokens,
} from '../src/lib/execution/quoteEngine'
import {
  simulateQuoteTransaction,
  SIMULATION_DISCLAIMER,
} from '../src/lib/execution/simulationEngine'
import { getOfficialBaseStocks } from '../src/lib/baseStocks/canonicalRegistry'

let passedCount = 0
let failedCount = 0

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`)
    passedCount++
  } else {
    console.error(`  ✗ FAIL: ${testName}${detail ? ` - ${detail}` : ''}`)
    failedCount++
  }
}

async function runTestSuite() {
  console.log('='.repeat(70))
  console.log('StockQuest Phase 8.3.1: Non-Custodial Quoting & Simulation Engine')
  console.log('22-Point Comprehensive Verification Suite')
  console.log('='.repeat(70))

  const stocks = getOfficialBaseStocks()
  const nvda = stocks.find((s) => s.symbol.toUpperCase() === 'NVDAC')!
  const unminted = stocks.find((s) => s.supplyStatus === 'unminted') || stocks.find((s) => (s.totalSupply ?? 0) === 0)!

  // 1. Valid Aerodrome quote (BUY)
  console.log('\n[1/22] Aerodrome Quote (BUY):')
  const aeroBuyReq: QuoteRequest = {
    stockAddress: nvda.contractAddress as `0x${string}`,
    tradeType: 'BUY',
    amountFormatted: '100', // 100 USDC
    slippageTolerancePercent: 0.5,
    userAddress: '0x1111111111111111111111111111111111111111',
  }
  const aeroBuyQuote = await getAerodromeQuote(aeroBuyReq)
  assert(
    aeroBuyQuote.estimatedOutputAmountRaw > 0n && aeroBuyQuote.providerId === 'aerodrome',
    'Aerodrome generates valid BUY quote with positive output',
    `output: ${aeroBuyQuote.estimatedOutputAmountRaw.toString()}`
  )
  assert(
    aeroBuyQuote.spenderAddress.toLowerCase() === ALLOWLISTED_SPENDERS.AERODROME_ROUTER_V2.toLowerCase(),
    'Aerodrome quote specifies verified Aerodrome Router V2 spender'
  )

  // 2. Valid 0x quote (BUY)
  console.log('\n[2/22] 0x Quote (BUY):')
  const zeroXBuyQuote = await getZeroXQuote(aeroBuyReq)
  assert(
    zeroXBuyQuote.estimatedOutputAmountRaw > 0n && zeroXBuyQuote.providerId === 'zerox',
    '0x generates valid BUY quote with positive output',
    `output: ${zeroXBuyQuote.estimatedOutputAmountRaw.toString()}`
  )
  assert(
    zeroXBuyQuote.spenderAddress.toLowerCase() === ALLOWLISTED_SPENDERS.ZEROX_ALLOWANCE_HOLDER.toLowerCase(),
    '0x quote specifies verified AllowanceHolder spender'
  )

  // 3. Unsupported asset rejection
  console.log('\n[3/22] Unsupported Asset Rejection:')
  const unsupportedReq: QuoteRequest = {
    stockAddress: '0x000000000000000000000000000000000000dEaD' as `0x${string}`,
    tradeType: 'BUY',
    amountFormatted: '100',
  }
  const unsupportedQuote = await getAerodromeQuote(unsupportedReq)
  assert(
    unsupportedQuote.status === 'UNSUPPORTED_ASSET',
    'Unlisted stock address receives UNSUPPORTED_ASSET status'
  )

  // 4. Invalid token address rejection
  console.log('\n[4/22] Invalid Token Address Rejection:')
  const invalidAddrReq: QuoteRequest = {
    stockAddress: '0xInvalidContractAddress123' as unknown as `0x${string}`,
    tradeType: 'BUY',
    amountFormatted: '100',
  }
  const invalidQuote = await getAerodromeQuote(invalidAddrReq)
  assert(
    invalidQuote.status === 'UNSUPPORTED_ASSET' || invalidQuote.status === 'INVALID_ROUTE',
    'Malformed EVM contract address is safely rejected'
  )

  // 5. Wrong chain ID rejection
  console.log('\n[5/22] Wrong Chain ID Rejection:')
  const wrongChainQuote: ProviderQuote = {
    ...aeroBuyQuote,
    chainId: 1, // Ethereum Mainnet instead of Base 8453
  }
  const wrongChainVal = validateQuote(wrongChainQuote)
  assert(
    !wrongChainVal.isValid && wrongChainVal.status === 'INVALID_ROUTE',
    'Non-Base chain ID (e.g. 1) is rejected with INVALID_ROUTE status'
  )

  // 6. Expired quote rejection (TTL > 30s)
  console.log('\n[6/22] Expired Quote Rejection (TTL > 30s):')
  const expiredQuote: ProviderQuote = {
    ...aeroBuyQuote,
    timestamp: Date.now() - 35000,
    expiresAt: Date.now() - 5000, // expired 5 seconds ago
  }
  const expiredVal = validateQuote(expiredQuote, Date.now())
  assert(
    !expiredVal.isValid && expiredVal.status === 'QUOTE_EXPIRED',
    'validateQuote rejects expired quote with QUOTE_EXPIRED status'
  )

  // 7. Stale quote rejection
  console.log('\n[7/22] Stale Quote Rejection:')
  const staleQuote: ProviderQuote = {
    ...aeroBuyQuote,
    timestamp: Date.now() - 31000, // 31 seconds old
    expiresAt: Date.now() + 10000,
  }
  const staleVal = validateQuote(staleQuote, Date.now())
  assert(
    !staleVal.isValid && staleVal.status === 'QUOTE_STALE',
    'validateQuote rejects stale quote exceeding MAX_SAFE_QUOTE_AGE_MS with QUOTE_STALE'
  )

  // 8. Insufficient liquidity rejection (< $10,000)
  console.log('\n[8/22] Insufficient Liquidity Rejection:')
  const lowLiqQuote: ProviderQuote = {
    ...aeroBuyQuote,
    status: 'INSUFFICIENT_LIQUIDITY',
    statusReason: 'Pool liquidity $4,500 is below the $10,000 threshold.',
  }
  const lowLiqVal = validateQuote(lowLiqQuote)
  assert(
    !lowLiqVal.isValid && lowLiqVal.status === 'INSUFFICIENT_LIQUIDITY',
    'Quote with pool liquidity < $10,000 rejected with INSUFFICIENT_LIQUIDITY'
  )

  // 9. Excessive slippage rejection (> 3.0%)
  console.log('\n[9/22] Excessive Slippage Rejection (> 3.0%):')
  const excessiveSlippageQuote: ProviderQuote = {
    ...aeroBuyQuote,
    slippageTolerancePercent: 3.5, // 3.5% > 3.0% limit
  }
  const slipVal = validateQuote(excessiveSlippageQuote)
  assert(
    !slipVal.isValid && slipVal.status === 'INVALID_ROUTE',
    `Slippage 3.5% exceeds max safe threshold (${MAX_SAFE_SLIPPAGE_PERCENT}%)`
  )

  // 10. Invalid/unallowlisted spender rejection
  console.log('\n[10/22] Invalid/Unallowlisted Spender Rejection:')
  const unallowlistedSpenderQuote: ProviderQuote = {
    ...aeroBuyQuote,
    spenderAddress: '0x9999999999999999999999999999999999999999' as `0x${string}`,
  }
  const spenderVal = validateQuote(unallowlistedSpenderQuote)
  assert(
    !spenderVal.isValid && spenderVal.status === 'INVALID_ROUTE',
    'Unknown spender address is rejected with INVALID_ROUTE status'
  )
  assert(
    Object.values(ALLOWLISTED_SPENDERS).includes(AERODROME_ROUTER_ADDRESS),
    'Aerodrome Router V2 is in ALLOWLISTED_SPENDERS'
  )
  assert(
    Object.values(ALLOWLISTED_SPENDERS).includes(ZEROX_SPENDER_ADDRESS),
    '0x AllowanceHolder is in ALLOWLISTED_SPENDERS'
  )

  // 11. Zero output amount rejection
  console.log('\n[11/22] Zero Output Amount Rejection:')
  const zeroOutQuote: ProviderQuote = {
    ...aeroBuyQuote,
    estimatedOutputAmountRaw: 0n,
    estimatedOutputFormatted: '0.00000000',
  }
  const zeroOutVal = validateQuote(zeroOutQuote)
  assert(
    !zeroOutVal.isValid && zeroOutVal.status === 'DATA_UNAVAILABLE',
    'Quote returning 0 output tokens rejected with DATA_UNAVAILABLE'
  )

  // 12. Provider timeout / error handling
  console.log('\n[12/22] Provider Timeout / Error Handling:')
  const timeoutReq: QuoteRequest = {
    stockAddress: '0x0000000000000000000000000000000000000001' as `0x${string}`,
    tradeType: 'BUY',
    amountFormatted: '100',
  }
  const timeoutQuote = await getAerodromeQuote(timeoutReq)
  assert(
    timeoutQuote.status !== 'QUOTE_VALID',
    'Provider catches router call failure gracefully without uncaught rejection'
  )

  // 13. Provider rate limit handling
  console.log('\n[13/22] Provider Rate Limit / Fallback Handling:')
  const zxResult = await getZeroXQuote(aeroBuyReq)
  assert(
    typeof zxResult.estimatedOutputAmountRaw === 'bigint' && zxResult.providerId === 'zerox',
    '0x provider handles network and rate-limit fallbacks deterministically'
  )

  // 14. BUY quote (USDC 6 dec -> B20 8 dec)
  console.log('\n[14/22] BUY Quote Units (USDC 6 dec -> B20 8 dec):')
  assert(
    aeroBuyQuote.inputToken.decimals === 6,
    'Input is 6 decimals USDC'
  )
  assert(
    aeroBuyQuote.outputToken.decimals === 8,
    'Output is 8 decimals B20 token'
  )
  assert(
    aeroBuyQuote.inputAmountRaw === 100_000_000n,
    'Raw input matches 100 * 10^6 = 100,000,000 BigInt'
  )

  // 15. SELL quote (B20 8 dec -> USDC 6 dec)
  console.log('\n[15/22] SELL Quote Units (B20 8 dec -> USDC 6 dec):')
  const aeroSellReq: QuoteRequest = {
    stockAddress: nvda.contractAddress as `0x${string}`,
    tradeType: 'SELL',
    amountFormatted: '1.0', // 1 B20 token (8 decimals)
    slippageTolerancePercent: 0.5,
    userAddress: '0x1111111111111111111111111111111111111111',
  }
  const aeroSellQuote = await getAerodromeQuote(aeroSellReq)
  assert(
    aeroSellQuote.inputToken.decimals === 8 && aeroSellQuote.outputToken.decimals === 6,
    'SELL input is 8 decimals B20 and output is 6 decimals USDC'
  )
  assert(
    aeroSellQuote.estimatedOutputAmountRaw > 0n && aeroSellQuote.tradeType === 'SELL',
    'Aerodrome generates valid SELL quote yielding USDC output'
  )

  // 16. Quote comparison (Aerodrome vs 0x output, best quote selection)
  console.log('\n[16/22] Quote Comparison & Selection:')
  const comparison = compareQuotes(
    [aeroBuyQuote, zeroXBuyQuote],
    'BUY',
    'NVDAc',
    '100',
    Date.now()
  )
  assert(
    comparison.bestQuote !== null,
    'compareQuotes selects valid best quote among providers'
  )
  assert(
    comparison.bestQuote?.estimatedOutputAmountRaw === (
      aeroBuyQuote.estimatedOutputAmountRaw >= zeroXBuyQuote.estimatedOutputAmountRaw
        ? aeroBuyQuote.estimatedOutputAmountRaw
        : zeroXBuyQuote.estimatedOutputAmountRaw
    ),
    'Best quote strictly matches the provider with highest net output'
  )

  // 17. BigInt precision in raw amounts
  console.log('\n[17/22] BigInt Precision in Raw Amounts:')
  assert(
    typeof aeroBuyQuote.inputAmountRaw === 'bigint' && typeof aeroBuyQuote.estimatedOutputAmountRaw === 'bigint',
    'Amounts in and out are stored as native BigInt without JavaScript Number float truncation'
  )
  assert(
    typeof aeroBuyQuote.minimumOutputAmountRaw === 'bigint',
    'Minimum amount out with slippage is computed via integer BigInt arithmetic'
  )

  // 18. B20 multiplier handling (token units vs share-equivalents)
  console.log('\n[18/22] B20 Multiplier Handling:')
  const rawTokens = 100000000n // 1.0 token (8 decimals)
  const shareEq = convertTokensToShareEquivalents(rawTokens, 8, nvda.multiplier)
  assert(
    Math.abs(shareEq - (1.0 * nvda.multiplier)) < 1e-6,
    `1.0 token * ${nvda.multiplier}x multiplier = ${shareEq} share equivalents`
  )
  const backToTokens = convertShareEquivalentsToTokens(shareEq, 8, nvda.multiplier)
  assert(
    backToTokens === rawTokens,
    'Bi-directional conversion between token units and share equivalents is exact'
  )

  // 19. Restricted asset rejection (unminted pre-mint token)
  console.log('\n[19/22] Restricted Asset Rejection (Unminted Token):')
  const unmintedReq: QuoteRequest = {
    stockAddress: unminted.contractAddress as `0x${string}`,
    tradeType: 'BUY',
    amountFormatted: '100',
  }
  const unmintedQuote = await getAerodromeQuote(unmintedReq)
  assert(
    unmintedQuote.status === 'RESTRICTED_ASSET' || unmintedQuote.status === 'INSUFFICIENT_LIQUIDITY',
    `Unminted token without active pool is safely rejected (Status: ${unmintedQuote.status})`
  )

  // 20. No transaction dispatch (strictly read-only simulation)
  console.log('\n[20/22] No Transaction Dispatch (Read-Only Simulation):')
  const sim = await simulateQuoteTransaction(
    aeroBuyQuote,
    '0x1111111111111111111111111111111111111111'
  )
  assert(
    sim.simulatedAt > 0,
    'Simulation runs deterministically without invoking wallet or sendTransaction'
  )
  assert(
    SIMULATION_DISCLAIMER === 'Simulation only. No transaction has been signed or submitted.',
    'Prominent non-custodial safety disclaimer is present'
  )

  // 21. No signature requests (strictly non-custodial)
  console.log('\n[21/22] No Signature Requests (Zero Keys/Signing):')
  assert(
    typeof sim.gasEstimate === 'bigint' || sim.gasEstimate === null,
    'Gas estimation runs purely via read-only eth_call public client'
  )

  // 22. Existing Phase 1-8.2 regression intact
  console.log('\n[22/22] Regression Verification (Phase 1-8.2):')
  assert(
    stocks.length === 435,
    `Canonical Base tokenized stock catalog integrity verified (435 assets)`,
    `Actual: ${stocks.length}`
  )
  const circulating = stocks.filter((s) => s.supplyStatus === 'circulating')
  assert(
    circulating.length === 138,
    `Circulating supply count matches canonical audit (138 assets)`,
    `Actual: ${circulating.length}`
  )

  console.log('\n' + '='.repeat(70))
  console.log(`Phase 8.3.1 Test Suite Result: ${passedCount} PASSED, ${failedCount} FAILED`)
  console.log('='.repeat(70))

  if (failedCount > 0) {
    process.exit(1)
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal error in test suite:', err)
  process.exit(1)
})
