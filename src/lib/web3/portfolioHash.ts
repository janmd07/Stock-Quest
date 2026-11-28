/**
 * StockQuest Canonical Portfolio Hashing & Verification Engine
 * Produces deterministic cryptographic commitments (Keccak-256) of portfolio allocations.
 * Phase 7.2 Security Fixes:
 * - L-1: Normalize weights to 2 decimal places before filtering zero weights
 * - L-2: Normalize tickers (trim whitespace, uppercase), reject conflicting duplicates
 * - M-2: Genuine owner & active status verification in comparison
 */

import { keccak256, stringToBytes } from 'viem'

export interface CanonicalAllocationItem {
  symbol: string
  weight: number // normalized percentage (e.g. 25.00)
}

export interface CanonicalPortfolioConfig {
  allocations: CanonicalAllocationItem[]
  budget: number
  currency: string
}

export interface PortfolioHashResult {
  canonicalJson: string
  configHash: `0x${string}`
  assetCount: number
  totalAllocationPercentage: number
}

export type VerificationStatus =
  | 'Verified'
  | 'Mismatch'
  | 'Not Registered'
  | 'Network Unavailable'

export interface VerificationComparisonResult {
  status: VerificationStatus
  localHash: `0x${string}`
  onchainHash: `0x${string}` | null
  version: number | null
  timestamp: number | null
  details: string
}

/**
 * Builds a deterministic canonical representation of portfolio allocations.
 * - FIX 5 (L-2): Trims whitespace, uppercases ticker symbols, and rejects conflicting duplicate keys
 * - FIX 4 (L-1): Normalizes weights to 2 decimal places FIRST, then excludes any weight <= 0
 * - Sorts symbols in alphabetical order
 * - Serializes to deterministic JSON string without whitespace variations
 */
export function buildCanonicalPortfolio(
  allocations: Record<string, number>,
  budget = 100000,
  currency = 'USD'
): CanonicalPortfolioConfig {
  const normalizedMap = new Map<string, number>()

  for (const rawKey of Object.keys(allocations)) {
    const rawVal = allocations[rawKey]
    if (typeof rawVal !== 'number' || isNaN(rawVal)) continue

    const normalizedSymbol = rawKey.trim().toUpperCase()
    if (!normalizedSymbol) continue

    // Normalize to 2 decimal places first
    const normalizedWeight = Number(rawVal.toFixed(2))

    // FIX 5: Reject conflicting duplicate ticker entries rather than silently double-counting
    if (normalizedMap.has(normalizedSymbol)) {
      const existingWeight = normalizedMap.get(normalizedSymbol)!
      if (existingWeight !== normalizedWeight) {
        throw new Error(
          `Conflicting duplicate ticker entry detected: "${normalizedSymbol}" has conflicting weights (${existingWeight}% vs ${normalizedWeight}%)`
        )
      }
    } else {
      normalizedMap.set(normalizedSymbol, normalizedWeight)
    }
  }

  // FIX 4: Exclude weights that normalize to zero (guarantees canonical JSON never contains 0 weight)
  const sortedSymbols = Array.from(normalizedMap.keys())
    .filter((sym) => {
      const weight = normalizedMap.get(sym)!
      return weight > 0
    })
    .sort((a, b) => a.localeCompare(b))

  const canonicalItems: CanonicalAllocationItem[] = sortedSymbols.map((symbol) => ({
    symbol,
    weight: normalizedMap.get(symbol)!,
  }))

  return {
    allocations: canonicalItems,
    budget: Math.round(budget),
    currency,
  }
}

/**
 * Computes the deterministic Keccak-256 cryptographic hash of a portfolio.
 */
export function computePortfolioConfigHash(
  allocations: Record<string, number>,
  budget = 100000,
  currency = 'USD'
): PortfolioHashResult {
  const canonical = buildCanonicalPortfolio(allocations, budget, currency)
  const canonicalJson = JSON.stringify(canonical)
  const configHash = keccak256(stringToBytes(canonicalJson))
  const totalAllocationPercentage = canonical.allocations.reduce((sum, item) => sum + item.weight, 0)

  return {
    canonicalJson,
    configHash,
    assetCount: canonical.allocations.length,
    totalAllocationPercentage: Number(totalAllocationPercentage.toFixed(2)),
  }
}

/**
 * Compares a calculated local portfolio hash against an onchain record.
 * Supports verifying owner matching and active status.
 */
export function comparePortfolioHashes(
  localHash: `0x${string}`,
  onchainHash: `0x${string}` | null | undefined,
  version: bigint | number | null | undefined,
  updatedAt: bigint | number | null | undefined,
  owner?: string | null,
  expectedOwner?: string | null,
  active?: boolean | null
): VerificationComparisonResult {
  if (!onchainHash || onchainHash === '0x' || onchainHash === '0x0000000000000000000000000000000000000000000000000000000000000000') {
    return {
      status: 'Not Registered',
      localHash,
      onchainHash: null,
      version: null,
      timestamp: null,
      details: 'This portfolio has not yet been registered on the selected blockchain network.',
    }
  }

  const verNumber = version !== undefined && version !== null ? Number(version) : null
  const tsNumber = updatedAt !== undefined && updatedAt !== null ? Number(updatedAt) : null

  // Verify owner match if expectedOwner is specified
  if (owner && expectedOwner && owner.toLowerCase() !== expectedOwner.toLowerCase()) {
    return {
      status: 'Mismatch',
      localHash,
      onchainHash,
      version: verNumber,
      timestamp: tsNumber,
      details: `Onchain record owner does not match the connected wallet address.`,
    }
  }

  // Verify active status
  if (active === false) {
    return {
      status: 'Mismatch',
      localHash,
      onchainHash,
      version: verNumber,
      timestamp: tsNumber,
      details: 'Onchain portfolio record is currently deactivated.',
    }
  }

  const normalizedLocal = localHash.toLowerCase()
  const normalizedOnchain = onchainHash.toLowerCase()

  if (normalizedLocal === normalizedOnchain) {
    return {
      status: 'Verified',
      localHash,
      onchainHash,
      version: verNumber,
      timestamp: tsNumber,
      details: `Cryptographic commitment strictly matches onchain registry (Version ${verNumber || 1}).`,
    }
  }

  return {
    status: 'Mismatch',
    localHash,
    onchainHash,
    version: verNumber,
    timestamp: tsNumber,
    details: 'Local portfolio configuration differs from the onchain record. Save onchain to update registry.',
  }
}
