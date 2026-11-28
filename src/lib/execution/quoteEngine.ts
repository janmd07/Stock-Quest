/**
 * Unified Quote Engine & Comparison Orchestrator
 * Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Orchestrates quoting across Aerodrome Finance and 0x Protocol Aggregator.
 * Enforces BigInt calculation precision, quote comparisons, and corporate action multiplier conversions.
 */

import { getAerodromeQuote } from './aerodromeProvider'
import { getZeroXQuote } from './zeroXProvider'
import { validateQuote } from './quoteValidation'
import type {
  ProviderQuote,
  QuoteComparisonResult,
  QuoteRequest,
} from './types'
import { getOfficialBaseStocks } from '../baseStocks/canonicalRegistry'

/**
 * Fetches quotes from all supported providers in parallel, validates each quote,
 * and identifies the safest best quote.
 */
export async function fetchUnifiedQuotes(request: QuoteRequest): Promise<QuoteComparisonResult> {
  const requestedAt = Date.now()
  const stocks = getOfficialBaseStocks()
  const stock = stocks.find(
    (s) => s.contractAddress.toLowerCase() === request.stockAddress.toLowerCase()
  )
  const stockSymbol = stock?.symbol || 'B20'

  // Query Aerodrome and 0x in parallel with timeout safety
  const [aeroResult, zeroXResult] = await Promise.allSettled([
    getAerodromeQuote(request),
    getZeroXQuote(request),
  ])

  const rawQuotes: ProviderQuote[] = []
  if (aeroResult.status === 'fulfilled') {
    rawQuotes.push(aeroResult.value)
  }
  if (zeroXResult.status === 'fulfilled') {
    rawQuotes.push(zeroXResult.value)
  }

  // Validate each quote
  const validatedQuotes = rawQuotes.map((q) => {
    const outcome = validateQuote(q, requestedAt)
    return {
      ...q,
      status: outcome.status,
      statusReason: outcome.reason,
    }
  })

  return compareQuotes(
    validatedQuotes,
    request.tradeType,
    stockSymbol,
    request.amountFormatted,
    requestedAt
  )
}

/**
 * Compares quotes for the exact same input token, amount, and trade type
 */
export function compareQuotes(
  quotes: ProviderQuote[],
  tradeType: 'BUY' | 'SELL',
  stockSymbol: string,
  inputAmountFormatted: string,
  requestedAt: number = Date.now()
): QuoteComparisonResult {
  const validQuotes = quotes.filter((q) => q.status === 'QUOTE_VALID')

  if (validQuotes.length === 0) {
    const firstReason = quotes[0]?.statusReason || 'No valid routes discovered.'
    return {
      bestQuote: null,
      quotes,
      requestedAt,
      tradeType,
      stockSymbol,
      inputAmountFormatted,
      isActionable: false,
      comparisonSummary: `Trading unavailable: ${firstReason}`,
    }
  }

  // Best quote: Highest estimated output amount (in BigInt)
  // For equal output: prefer lower price impact, then Aerodrome (native AMM)
  const sortedQuotes = [...validQuotes].sort((a, b) => {
    if (b.estimatedOutputAmountRaw !== a.estimatedOutputAmountRaw) {
      return b.estimatedOutputAmountRaw > a.estimatedOutputAmountRaw ? 1 : -1
    }
    const impactA = a.priceImpactPercent ?? 0
    const impactB = b.priceImpactPercent ?? 0
    if (impactA !== impactB) {
      return impactA - impactB
    }
    return a.providerId === 'aerodrome' ? -1 : 1
  })

  const bestQuote = sortedQuotes[0]
  const otherQuotesCount = quotes.length - 1

  let comparisonSummary = `Best execution route: ${bestQuote.providerName} yields ${bestQuote.estimatedOutputFormatted} ${bestQuote.outputToken.symbol}`
  if (otherQuotesCount > 0) {
    comparisonSummary += ` (evaluated across ${quotes.length} providers with ${bestQuote.priceImpactPercent?.toFixed(2) || '0.00'}% price impact).`
  }

  return {
    bestQuote,
    quotes,
    requestedAt,
    tradeType,
    stockSymbol,
    inputAmountFormatted,
    isActionable: true,
    comparisonSummary,
  }
}

/**
 * Converts a raw B20 token unit amount to underlying share equivalents
 * using the asset's active corporate action multiplier.
 * Supports both raw BigInt tokens with decimals, and formatted number units.
 */
export function convertTokensToShareEquivalents(
  tokenAmount: number | bigint,
  decimalsOrMultiplier: number = 1.0,
  maybeMultiplier?: number
): number {
  if (typeof tokenAmount === 'bigint') {
    const decimals = decimalsOrMultiplier
    const multiplier = maybeMultiplier ?? 1.0
    const tokens = Number(tokenAmount) / 10 ** decimals
    return tokens * multiplier
  }
  const multiplier = decimalsOrMultiplier
  return tokenAmount * multiplier
}

/**
 * Converts underlying share equivalents to token units.
 * Supports returning BigInt raw tokens when decimals are provided.
 */
export function convertShareEquivalentsToTokens(
  shares: number,
  decimalsOrMultiplier: number = 1.0,
  maybeMultiplier?: number
): bigint | number {
  if (maybeMultiplier !== undefined) {
    const decimals = decimalsOrMultiplier
    const multiplier = maybeMultiplier
    const tokenFloat = multiplier > 0 ? shares / multiplier : shares
    return BigInt(Math.round(tokenFloat * 10 ** decimals))
  }
  const multiplier = decimalsOrMultiplier
  return multiplier > 0 ? Number((shares / multiplier).toFixed(4)) : shares
}
