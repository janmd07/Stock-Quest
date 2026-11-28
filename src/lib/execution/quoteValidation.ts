/**
 * Quote Validation & Safety Engine
 * Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Strict specifications:
 * - Base Mainnet Chain ID (8453) enforcement.
 * - Allowlisted routers and spenders only.
 * - Quote expiry (30-second TTL) and stale quote detection.
 * - Slippage tolerance and price impact boundaries.
 * - Zero-output rejection.
 */

import {
  ALLOWLISTED_SPENDERS,
  BASE_MAINNET_CHAIN_ID,
  type ProviderQuote,
  type QuoteValidationStatus,
} from './types'

export const MAX_SAFE_SLIPPAGE_PERCENT = 3.0
export const MAX_SAFE_PRICE_IMPACT_PERCENT = 5.0
export const MAX_SAFE_QUOTE_AGE_MS = 30 * 1000 // 30s TTL

const ALLOWLISTED_SPENDER_SET = new Set<string>(
  Object.values(ALLOWLISTED_SPENDERS).map((addr) => addr.toLowerCase())
)

export interface ValidationOutcome {
  isValid: boolean
  status: QuoteValidationStatus
  reason: string
}

export function isQuoteExpired(quote: ProviderQuote, currentTimestamp: number = Date.now()): boolean {
  return currentTimestamp > quote.expiresAt
}

export function isQuoteStale(quote: ProviderQuote, currentTimestamp: number = Date.now()): boolean {
  return (currentTimestamp - quote.timestamp) > MAX_SAFE_QUOTE_AGE_MS
}

/**
 * Validates a provider quote against all execution security bounds
 */
export function validateQuote(quote: ProviderQuote, currentTimestamp: number = Date.now()): ValidationOutcome {
  // 1. Existing error status
  if (quote.status !== 'QUOTE_VALID') {
    return {
      isValid: false,
      status: quote.status,
      reason: quote.statusReason || 'Quote failed provider validation.',
    }
  }

  // 2. Chain ID check
  if (quote.chainId !== BASE_MAINNET_CHAIN_ID) {
    return {
      isValid: false,
      status: 'INVALID_ROUTE',
      reason: `Invalid chain ID ${quote.chainId}; must strictly target Base Mainnet (8453).`,
    }
  }

  // 3. Spender Allowlist check
  const spenderNorm = quote.spenderAddress.toLowerCase()
  if (!ALLOWLISTED_SPENDER_SET.has(spenderNorm)) {
    return {
      isValid: false,
      status: 'INVALID_ROUTE',
      reason: `Spender address ${quote.spenderAddress} is not in the verified Base allowlist.`,
    }
  }

  // 4. Expiration check
  if (currentTimestamp >= quote.expiresAt) {
    return {
      isValid: false,
      status: 'QUOTE_EXPIRED',
      reason: `Quote has expired (TTL: ${quote.ttlSeconds}s). Refresh required.`,
    }
  }

  // 5. Staleness check
  const ageMs = currentTimestamp - quote.timestamp
  if (ageMs > MAX_SAFE_QUOTE_AGE_MS) {
    return {
      isValid: false,
      status: 'QUOTE_STALE',
      reason: `Quote is ${Math.round(ageMs / 1000)}s old; exceeds 30-second freshness window.`,
    }
  }

  // 6. Zero Output check
  if (quote.estimatedOutputAmountRaw <= 0n || quote.minimumOutputAmountRaw <= 0n) {
    return {
      isValid: false,
      status: 'DATA_UNAVAILABLE',
      reason: 'Estimated output amount is zero or negative.',
    }
  }

  // 7. Slippage Limit check
  if (quote.slippageTolerancePercent > MAX_SAFE_SLIPPAGE_PERCENT) {
    return {
      isValid: false,
      status: 'INVALID_ROUTE',
      reason: `Slippage tolerance (${quote.slippageTolerancePercent}%) exceeds maximum safe limit of ${MAX_SAFE_SLIPPAGE_PERCENT}%.`,
    }
  }

  // 8. Price Impact check
  if (quote.priceImpactPercent !== null && quote.priceImpactPercent > MAX_SAFE_PRICE_IMPACT_PERCENT) {
    return {
      isValid: false,
      status: 'INSUFFICIENT_LIQUIDITY',
      reason: `Estimated price impact (${quote.priceImpactPercent.toFixed(2)}%) exceeds safe threshold of ${MAX_SAFE_PRICE_IMPACT_PERCENT}%.`,
    }
  }

  return {
    isValid: true,
    status: 'QUOTE_VALID',
    reason: 'Quote passes all security and safety validation checks.',
  }
}
