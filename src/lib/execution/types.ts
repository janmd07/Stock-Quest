/**
 * Non-Custodial Quoting & Simulation Engine — Type Definitions
 * Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Strict specifications:
 * - Base Mainnet (Chain ID: 8453) only.
 * - Quote tokens: Native USDC (6 decimals) <-> B20 stock token (8 decimals).
 * - Distinguishes token units from underlying share equivalents (via uiMultiplier).
 * - Read-only quote validation & transaction simulation.
 * - Zero transaction submission or write execution in this phase.
 */

export const BASE_MAINNET_CHAIN_ID = 8453
export const BASE_SEPOLIA_CHAIN_ID = 84532
export const BASE_USDC_ADDRESS: `0x${string}` = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'
export const BASE_USDC_DECIMALS = 6

export const ALLOWLISTED_SPENDERS = {
  AERODROME_ROUTER_V2: '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43' as `0x${string}`,
  AERODROME_SLIPSTREAM: '0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5' as `0x${string}`,
  ZEROX_ALLOWANCE_HOLDER: '0x0000000000001fF3684f28c67538d4D072C22734' as `0x${string}`,
  UNISWAP_V3_SWAP_ROUTER_02: '0x2626664c2603336E57B271c5C0b26F421741e481' as `0x${string}`,
} as const

export type QuoteValidationStatus =
  | 'QUOTE_VALID'
  | 'QUOTE_EXPIRED'
  | 'QUOTE_STALE'
  | 'INSUFFICIENT_LIQUIDITY'
  | 'UNSUPPORTED_ASSET'
  | 'RESTRICTED_ASSET'
  | 'INVALID_ROUTE'
  | 'PROVIDER_UNAVAILABLE'
  | 'DATA_UNAVAILABLE'

export type ExecutionEligibilityStatus =
  | 'READY_FOR_USER_REVIEW'
  | 'BLOCKED'
  | 'INSUFFICIENT_BALANCE'
  | 'INSUFFICIENT_GAS'
  | 'QUOTE_EXPIRED'
  | 'INVALID_ROUTE'
  | 'RESTRICTED_ASSET'
  | 'WRONG_NETWORK'
  | 'SIMULATION_FAILED'

export interface EligibilityCheck {
  id: string
  label: string
  passed: boolean
  message: string
  critical: boolean
}

export interface EligibilityAssessment {
  status: ExecutionEligibilityStatus
  isEligible: boolean
  reason: string
  checks: EligibilityCheck[]
  userBalanceRaw: bigint
  userBalanceFormatted: string
  userNativeGasRaw: bigint
  userNativeGasFormatted: string
  currentAllowanceRaw: bigint
  currentAllowanceFormatted: string
  needsApproval: boolean
}

export interface ConstructedTransaction {
  to: `0x${string}`
  data: `0x${string}`
  value: bigint
  gasEstimate: bigint
  chainId: number
  description: string
  spenderAddress: `0x${string}`
  isExactApproval: boolean
  exactAmountRaw?: bigint
}

export type TransactionLifecycleState =
  | 'IDLE'
  | 'AWAITING_APPROVAL'
  | 'PENDING_APPROVAL'
  | 'APPROVAL_CONFIRMED'
  | 'AWAITING_SWAP'
  | 'PENDING_SWAP'
  | 'SUCCESS'
  | 'REVERTED'
  | 'USER_REJECTED'

export interface ExecutionHistoryRecord {
  id: string
  timestamp: number
  side: TradeType
  stockSymbol: string
  stockAddress: `0x${string}`
  inputFormatted: string
  outputFormatted: string
  chainId: number
  txHash?: `0x${string}`
  approvalTxHash?: `0x${string}`
  status: 'SUCCESS' | 'REVERTED' | 'FAILED'
  explorerUrl?: string
  revertReason?: string
}

export type TradeType = 'BUY' | 'SELL'

export interface TokenMeta {
  address: `0x${string}`
  symbol: string
  name: string
  decimals: number
  multiplier?: number
}

export interface QuoteRequest {
  stockAddress: `0x${string}`
  tradeType: TradeType
  /** Amount formatted in natural units (e.g. 100 USDC or 2.5 shares) */
  amountFormatted: string
  /** Maximum allowable slippage percentage (e.g. 0.5%) */
  slippageTolerancePercent?: number
  /** User wallet address for quote simulation & allowance checking */
  userAddress?: `0x${string}`
}

export interface ProviderQuote {
  providerId: 'aerodrome' | 'zerox' | 'uniswap'
  providerName: string
  chainId: number
  inputToken: TokenMeta
  outputToken: TokenMeta
  tradeType: TradeType
  inputAmountRaw: bigint
  estimatedOutputAmountRaw: bigint
  minimumOutputAmountRaw: bigint
  inputAmountFormatted: string
  estimatedOutputFormatted: string
  minimumOutputFormatted: string
  executionPrice: number
  priceImpactPercent: number | null
  slippageTolerancePercent: number
  route: string[]
  venue: string
  liquiditySource: string
  routerAddress: `0x${string}`
  spenderAddress: `0x${string}`
  calldata?: `0x${string}`
  estimatedGas?: bigint
  timestamp: number
  expiresAt: number // Timestamp in ms
  ttlSeconds: number
  status: QuoteValidationStatus
  statusReason?: string
  isSimulationSuccess?: boolean
  simulationError?: string
}

export interface QuoteComparisonResult {
  bestQuote: ProviderQuote | null
  quotes: ProviderQuote[]
  requestedAt: number
  tradeType: TradeType
  stockSymbol: string
  inputAmountFormatted: string
  isActionable: boolean
  comparisonSummary: string
}

export interface SimulationResult {
  isSuccess: boolean
  gasEstimate: bigint | null
  revertReason: string | null
  simulatedOutputRaw: bigint | null
  simulatedOutputFormatted: string | null
  simulatedAt: number
}
