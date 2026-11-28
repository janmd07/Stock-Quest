/**
 * Base Tokenized Stock Intelligence Engine — Type Definitions
 * Phase 8.1.2: Data Integrity Remediation
 * 
 * Strict specifications:
 * - Canonical identity is the smart contract address on Base Mainnet (Chain ID 8453).
 * - Distinguishes verified B20 assets from unverified, unminted, or paused assets.
 * - Captures official issuer NAV price and timestamp when present.
 * - Multiplier and share-equivalent balance calculations (ERC-8056).
 * - Dynamic count breakdown: Total Registered, Circulating, Active Pools.
 */

export type VerificationStatus = 'verified' | 'unverified' | 'unminted' | 'inactive' | 'paused'
export type SupplyStatus = 'circulating' | 'unminted'
export type AvailabilityStatus = 'active_pool' | 'no_pool' | 'unminted' | 'paused'

export interface BaseTokenizedStock {
  /** Canonical identity: Base Mainnet smart contract address */
  contractAddress: `0x${string}`
  /** Token ticker symbol (e.g. 'AAPLc', 'NVDAc') */
  symbol: string
  /** Underlying equity ticker (e.g. 'AAPL', 'NVDA') */
  underlyingTicker: string
  /** Full corporate asset name */
  name: string
  /** Decimals (typically 8 for B20 tokens) */
  decimals: number
  /** Dynamic corporate action multiplier (scaled: 1.0 = 1:1 ratio) */
  multiplier: number
  /** Raw onchain multiplier in WAD (1e18 precision), e.g. 1000500389301980219 */
  rawMultiplierWad?: string
  /** Official token icon URL */
  iconUrl?: string
  /** Standard International Securities Identification Number */
  isin: string
  /** Abu Dhabi Global Market specific ISIN */
  adgmIsin: string
  /** Official asset description / prospectus overview */
  description: string
  /** Link to approved regulatory prospectus PDF */
  prospectusUrl?: string
  /** Timestamp of initial mint */
  firstMintDate?: string
  /** Total reported onchain circulating supply */
  totalSupply?: number
  /** Supply status: circulating if totalSupply > 0, unminted if 0 or undefined */
  supplyStatus: SupplyStatus
  /** Official Net Asset Value (NAV) price from Coinbase API feed */
  officialNavPrice?: number | null
  /** Timestamp when official NAV price was updated */
  officialNavUpdatedAt?: string | null
  /** Verified status against official Coinbase / Base B20 registry */
  isVerified: boolean
  /** Operational status */
  status: VerificationStatus
  /** Current liquidity/market availability */
  availabilityStatus?: AvailabilityStatus
  /** Compliance & transfer policy notes */
  transferPolicyNote?: string
  /** Explicit regulatory & trading eligibility notice */
  regulatoryNotice?: string
}

export interface StockPriceIntelligence {
  contractAddress: `0x${string}`
  symbol: string
  /** Live pool price in USD from decentralized liquidity venues (e.g. Aerodrome on Base) */
  poolPriceUsd: number | null
  /** Reference stock price / NAV of underlying equity in USD */
  referencePriceUsd: number | null
  /** Price gap percentage: ((poolPrice - referencePrice) / referencePrice) * 100 */
  priceGapPercent: number | null
  /** DEX identifier where liquidity is routed (e.g. 'Aerodrome', 'Uniswap') */
  dexId: string | null
  /** DEX pool liquidity in USD */
  liquidityUsd: number | null
  /** 24-hour pool trading volume in USD */
  volume24hUsd: number | null
  /** Attribution source for pool price */
  dataSource: string
  /** Attribution source for reference price / NAV */
  referenceSource: string
  /** Timestamp when official reference NAV was published by issuer oracle */
  navPriceUpdatedAt: string | null
  /** True if reference NAV comes directly from official issuer feed */
  isNavOfficial: boolean
  /** True if reference NAV falls back to benchmark catalog */
  isNavFallback: boolean
  /** Unix timestamp in ms when price was observed */
  lastUpdated: number
  /** True if price data is older than 5 minutes */
  isStale: boolean
  /** True if no market price or reference NAV is available */
  isUnavailable: boolean
}

export interface WalletB20Holding {
  contractAddress: `0x${string}`
  symbol: string
  name: string
  /** Raw unscaled token balance from ledger (uint256) */
  rawBalance: bigint
  /** Raw balance normalized by token decimals (rawBalance / 10^decimals) */
  normalizedRawUnits: number
  /** Active corporate action multiplier ratio */
  uiMultiplier: number
  /** Exact share-equivalent balance (normalizedRawUnits * uiMultiplier) */
  shareEquivalentBalance: number
  /** Estimated value in USD based on pool price or reference price */
  estimatedValueUsd: number | null
  /** Loading indicator */
  isLoading: boolean
  /** Error message if contract read failed */
  error?: string | null
}

export interface BaseIntelligenceStats {
  totalRegistered: number
  circulatingSupplyCount: number
  unmintedCount: number
  activePoolsCount: number
  walletHoldingsCount: number
  totalWalletValueUsd: number
  totalShareEquivalents: number
  averagePriceGapPercent: number | null
  // Legacy aliases for backward compatibility
  totalAssets?: number
  verifiedAssets?: number
}

export interface StaticCatalogEnvelope {
  retrieved_at: string
  source_url: string
  catalog_version: string
  total_registered: number
  circulating_count: number
  tokens: unknown[]
}
