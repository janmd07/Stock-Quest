/**
 * Canonical Base Tokenized Stock Registry
 * Phase 8.1.2: Official Asset Discovery & Remediation Engine
 * 
 * Sources:
 * - https://www.base.org/stocks
 * - https://docs.base.org/sdks/tokenized-stocks/overview
 * - https://docs.base.org/build-on-base/integrate-defi/list-tokenized-stocks
 * - Coinbase Tokenized Stocks Public API: https://api.coinbase.com/v1/tokenized-stocks
 * 
 * Strict Invariants:
 * 1. Contract address on Base Mainnet (Chain ID: 8453) is the canonical asset identity.
 * 2. Symbol matching alone NEVER proves asset identity.
 * 3. Never invent or guess contract addresses.
 * 4. Distinguish verified, circulating, unminted, and inactive assets.
 * 5. Full pagination without artificial page caps (with 50-page safety ceiling).
 * 6. Deduplication and repeated-token protection.
 */

import officialStocksJson from '@/data/officialBaseStocks.json'
import type { BaseTokenizedStock, SupplyStatus, VerificationStatus } from './types'

export const BASE_MAINNET_CHAIN_ID = 8453
export const BASE_MAINNET_NAME = 'Base Mainnet'
export const BASE_MAINNET_RPC = 'https://mainnet.base.org'
export const BASE_MAINNET_FALLBACK_RPCS = [
  'https://base.llamarpc.com',
  'https://1rpc.io/base',
  'https://mainnet.base.org',
]
export const BASESCAN_BASE_URL = 'https://basescan.org'

/**
 * Normalizes an EVM address to canonical lowercase format.
 * Validates that the input is a valid 42-character hex address.
 */
export function normalizeContractAddress(address: string): `0x${string}` {
  const trimmed = address.trim()
  if (!/^0x[0-9a-fA-F]{40}$/.test(trimmed)) {
    throw new Error(`Invalid EVM contract address format: ${address}`)
  }
  return trimmed.toLowerCase() as `0x${string}`
}

/**
 * Checks if a string is a valid EVM address
 */
export function isValidContractAddress(address: string): address is `0x${string}` {
  return /^0x[0-9a-fA-F]{40}$/.test(address.trim())
}

/**
 * Derives underlying stock ticker from token symbol
 * (e.g. 'AAPLc' -> 'AAPL', 'NVDAc' -> 'NVDA', 'GOOGLc' -> 'GOOGL')
 */
export function extractUnderlyingTicker(symbol: string): string {
  if (symbol.endsWith('c') && symbol.length > 1) {
    return symbol.slice(0, -1).toUpperCase()
  }
  return symbol.toUpperCase()
}

/**
 * Builds canonical verified asset object from raw API or JSON record
 */
export interface RawStockRecord {
  contract_address: string
  symbol: string
  name: string
  decimals?: number
  icon_url?: string
  total_supply?: number
  isin?: string
  multiplier?: number
  description?: string
  first_mint_date?: string
  adgm_isin?: string
  nav_price?: number
  nav_price_updated_at?: string
}

export function parseStockRecord(raw: RawStockRecord): BaseTokenizedStock {
  const canonicalAddress = normalizeContractAddress(raw.contract_address)
  const symbol = raw.symbol.trim()
  const underlyingTicker = extractUnderlyingTicker(symbol)
  const multiplier = typeof raw.multiplier === 'number' && raw.multiplier > 0 ? raw.multiplier : 1.0

  const hasPositiveSupply = typeof raw.total_supply === 'number' && raw.total_supply > 0
  const supplyStatus: SupplyStatus = hasPositiveSupply ? 'circulating' : 'unminted'
  const status: VerificationStatus = hasPositiveSupply ? 'verified' : 'unminted'

  const officialNavPrice = typeof raw.nav_price === 'number' && raw.nav_price > 0 ? raw.nav_price : null
  const officialNavUpdatedAt = raw.nav_price_updated_at?.trim() || null

  return {
    contractAddress: canonicalAddress,
    symbol,
    underlyingTicker,
    name: raw.name?.trim() || symbol,
    decimals: typeof raw.decimals === 'number' ? raw.decimals : 8,
    multiplier,
    rawMultiplierWad: Math.round(multiplier * 1e18).toString(),
    iconUrl: raw.icon_url || `https://api.coinbase.com/v1/tokenized-stocks/images/${symbol}.png`,
    isin: raw.isin?.trim() || 'N/A',
    adgmIsin: raw.adgm_isin?.trim() || 'N/A',
    description: raw.description?.trim() || `Official Coinbase Tokenized Stock certificate on Base Mainnet.`,
    prospectusUrl: `https://api.coinbase.com/v1/tokenized-stocks/prospectus/${symbol}.pdf`,
    firstMintDate: raw.first_mint_date,
    totalSupply: raw.total_supply,
    supplyStatus,
    officialNavPrice,
    officialNavUpdatedAt,
    isVerified: true,
    status,
    transferPolicyNote: 'Issued under ADGM jurisdiction & Regulation S. Transferable to eligible non-U.S. holders.',
    regulatoryNotice:
      'Issued under Regulation S / ADGM jurisdiction. Public onchain token balance detection does NOT grant or imply legal securities trading eligibility. Trading may be restricted by issuer compliance.',
  }
}

// Support wrapped metadata envelope or raw array fallback
interface EnvelopeJson {
  retrieved_at?: string
  source_url?: string
  catalog_version?: string
  total_registered?: number
  circulating_count?: number
  tokens?: RawStockRecord[]
}

const rawImported = officialStocksJson as EnvelopeJson | RawStockRecord[]

export const STATIC_CATALOG_METADATA = {
  retrievedAt: (rawImported as EnvelopeJson).retrieved_at || '2026-11-26T14:38:43Z',
  sourceUrl: (rawImported as EnvelopeJson).source_url || 'https://api.coinbase.com/v1/tokenized-stocks',
  catalogVersion: (rawImported as EnvelopeJson).catalog_version || '1.1.0',
  totalRegistered: (rawImported as EnvelopeJson).total_registered || 435,
  circulatingCount: (rawImported as EnvelopeJson).circulating_count || 138,
}

const rawTokensArray: RawStockRecord[] = Array.isArray(rawImported)
  ? (rawImported as RawStockRecord[])
  : Array.isArray((rawImported as EnvelopeJson).tokens)
  ? (rawImported as EnvelopeJson).tokens!
  : []

// Build static in-memory index from verified snapshot
const STATIC_STOCKS_PARSED: BaseTokenizedStock[] = rawTokensArray.map(parseStockRecord)

const ADDRESS_LOOKUP_MAP = new Map<string, BaseTokenizedStock>()
const SYMBOL_LOOKUP_MAP = new Map<string, BaseTokenizedStock>()

for (const stock of STATIC_STOCKS_PARSED) {
  ADDRESS_LOOKUP_MAP.set(stock.contractAddress, stock)
  SYMBOL_LOOKUP_MAP.set(stock.symbol.toUpperCase(), stock)
}

/**
 * Returns all verified Base Tokenized Stocks from the canonical registry
 */
export function getOfficialBaseStocks(): BaseTokenizedStock[] {
  return [...STATIC_STOCKS_PARSED]
}

/**
 * Retrieves a verified stock strictly by its canonical contract address
 */
export function getOfficialStockByAddress(address: string): BaseTokenizedStock | undefined {
  if (!isValidContractAddress(address)) return undefined
  const normalized = normalizeContractAddress(address)
  return ADDRESS_LOOKUP_MAP.get(normalized)
}

/**
 * Verifies if a given contract address is an official Coinbase/Base B20 tokenized stock
 */
export function isOfficialBaseStockAddress(address: string): boolean {
  if (!isValidContractAddress(address)) return false
  const normalized = normalizeContractAddress(address)
  return ADDRESS_LOOKUP_MAP.has(normalized)
}

/**
 * Finds stocks by ticker symbol (advisory lookup only; never treated as identity proof)
 */
export function findStocksBySymbolAdvisory(symbol: string): BaseTokenizedStock[] {
  const query = symbol.trim().toUpperCase()
  return STATIC_STOCKS_PARSED.filter(
    (s) => s.symbol.toUpperCase() === query || s.underlyingTicker === query
  )
}

/**
 * Helper to fetch with timeout and retry logic
 */
async function fetchWithRetry(url: string, maxRetries = 2, timeoutMs = 8000): Promise<Response> {
  let lastError: Error | null = null
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await globalThis.fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
      clearTimeout(timer)
      if (res.ok) return res
    } catch (err) {
      clearTimeout(timer)
      lastError = err instanceof Error ? err : new Error(String(err))
      if (attempt < maxRetries) {
        // Backoff 250ms
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)))
      }
    }
  }
  throw lastError || new Error(`Fetch failed for ${url}`)
}

/**
 * Fetches live catalog from Coinbase public API.
 * FIX 4: Complete pagination until next_page_token is null with safety ceiling of 50 pages,
 * duplicate-address protection, and repeated-token detection.
 */
export async function fetchLiveBaseStocksCatalog(): Promise<BaseTokenizedStock[]> {
  const API_ENDPOINT = 'https://api.coinbase.com/v1/tokenized-stocks?page_size=100'
  const SAFETY_CEILING_PAGES = 50

  try {
    const tokens: RawStockRecord[] = []
    const seenAddresses = new Set<string>()
    const seenPageTokens = new Set<string>()

    let nextUrl: string | null = API_ENDPOINT
    let pagesFetched = 0

    while (nextUrl && pagesFetched < SAFETY_CEILING_PAGES) {
      const res = await fetchWithRetry(nextUrl, 2, 8000)
      const rawPayload = (await res.json()) as { tokens?: RawStockRecord[]; next_page_token?: string }

      if (Array.isArray(rawPayload.tokens)) {
        for (const token of rawPayload.tokens) {
          if (token.contract_address && isValidContractAddress(token.contract_address)) {
            const canonical = normalizeContractAddress(token.contract_address)
            // Duplicate address protection
            if (!seenAddresses.has(canonical)) {
              seenAddresses.add(canonical)
              tokens.push(token)
            }
          }
        }
      }

      pagesFetched++

      const nextToken = rawPayload.next_page_token?.trim()
      if (nextToken) {
        // Repeated token detection (prevent infinite pagination loop)
        if (seenPageTokens.has(nextToken)) {
          console.warn('[BaseStockCatalog] Loop detected: repeated next_page_token; terminating pagination.')
          break
        }
        seenPageTokens.add(nextToken)
        nextUrl = `https://api.coinbase.com/v1/tokenized-stocks?page_size=100&page_token=${nextToken}`
      } else {
        nextUrl = null
      }
    }

    if (pagesFetched >= SAFETY_CEILING_PAGES && nextUrl !== null) {
      console.warn(
        `[BaseStockCatalog] Safety ceiling of ${SAFETY_CEILING_PAGES} pages reached; catalog may be incomplete.`
      )
    }

    if (tokens.length > 0) {
      const liveParsed = tokens.map(parseStockRecord)
      // Update in-memory registry map with fresh data
      for (const stock of liveParsed) {
        ADDRESS_LOOKUP_MAP.set(stock.contractAddress, stock)
      }
      return liveParsed
    }
  } catch (err) {
    console.warn('[BaseStockCatalog] Live catalog fetch failed, falling back to static registry:', err)
  }

  return getOfficialBaseStocks()
}
