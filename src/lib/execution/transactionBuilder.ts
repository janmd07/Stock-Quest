/**
 * Isolated Transaction Builders
 * Phase 8.3.2: User-Authorized Non-Custodial Execution Engine
 * 
 * Strict specifications:
 * - Exact-amount ERC-20 approval only. Zero unlimited approvals permitted.
 * - Aerodrome BUY and SELL swap calldata builders with strict slippage protection.
 * - Spender address verification against ALLOWLISTED_SPENDERS.
 * - BigInt precision across all raw amounts.
 * - MAINNET WRITE GUARD: Strictly blocks Base Mainnet (8453) write transactions.
 */

import { encodeFunctionData, parseAbi } from 'viem'
import { appendBuilderAttribution } from '../web3/attribution'
import {
  ALLOWLISTED_SPENDERS,
  BASE_MAINNET_CHAIN_ID,
  BASE_USDC_ADDRESS,
  type ConstructedTransaction,
} from './types'

export const AERODROME_ROUTER_ADDRESS = ALLOWLISTED_SPENDERS.AERODROME_ROUTER_V2

export const ERC20_APPROVE_ABI = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
])

export const AERODROME_ROUTER_SWAP_ABI = parseAbi([
  'function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, (address from, address to, bool stable)[] routes, address toAddress, uint256 deadline) returns (uint256[] amounts)',
])

const ALLOWLISTED_SPENDER_ADDRESSES = new Set(
  Object.values(ALLOWLISTED_SPENDERS).map((s) => s.toLowerCase())
)

export class MainnetWriteForbiddenError extends Error {
  constructor(message: string = 'Base Mainnet write operations are strictly prohibited in Phase 8.3.2.') {
    super(message)
    this.name = 'MainnetWriteForbiddenError'
  }
}

export class InvalidSpenderError extends Error {
  constructor(spender: string) {
    super(`Spender address ${spender} is not in the verified allowlist.`)
    this.name = 'InvalidSpenderError'
  }
}

/**
 * Validates that an approval is for an exact amount and not an unlimited approval
 */
export function assertExactApproval(amount: bigint): void {
  const maxUint256 = (1n << 256n) - 1n
  const halfMax = maxUint256 / 2n
  if (amount >= halfMax || amount <= 0n) {
    throw new Error('Unlimited or zero approvals are strictly prohibited. Exact approval amount required.')
  }
}

/**
 * Builds an exact-amount ERC-20 approval transaction
 */
export function buildExactApprovalTx(params: {
  tokenAddress: `0x${string}`
  spenderAddress: `0x${string}`
  exactAmountRaw: bigint
  chainId: number
  tokenSymbol: string
}): ConstructedTransaction {
  const { tokenAddress, spenderAddress, exactAmountRaw, chainId, tokenSymbol } = params

  // 1. Spender allowlist guard
  if (!ALLOWLISTED_SPENDER_ADDRESSES.has(spenderAddress.toLowerCase())) {
    throw new InvalidSpenderError(spenderAddress)
  }

  // 2. Exact amount guard (no unlimited approvals)
  assertExactApproval(exactAmountRaw)

  // 3. Mainnet write guard
  if (chainId === BASE_MAINNET_CHAIN_ID) {
    throw new MainnetWriteForbiddenError(
      'Cannot construct Mainnet approval transaction: Base Mainnet write operations are strictly prohibited in this phase.'
    )
  }

  const rawData = encodeFunctionData({
    abi: ERC20_APPROVE_ABI,
    functionName: 'approve',
    args: [spenderAddress, exactAmountRaw],
  })
  const data = appendBuilderAttribution(rawData, chainId)

  return {
    to: tokenAddress,
    data,
    value: 0n,
    gasEstimate: 45_000n,
    chainId,
    description: `Approve exact ${tokenSymbol} amount for ${spenderAddress.slice(0, 8)}...`,
    spenderAddress,
    isExactApproval: true,
    exactAmountRaw,
  }
}

/**
 * Builds an Aerodrome BUY transaction (USDC -> B20 Stock Token)
 */
export function buildAerodromeBuyTx(params: {
  stockAddress: `0x${string}`
  usdcAmountInRaw: bigint
  minStockOutRaw: bigint
  recipient: `0x${string}`
  chainId: number
  stockSymbol: string
  deadlineMinutes?: number
}): ConstructedTransaction {
  const {
    stockAddress,
    usdcAmountInRaw,
    minStockOutRaw,
    recipient,
    chainId,
    stockSymbol,
    deadlineMinutes = 10,
  } = params

  if (usdcAmountInRaw <= 0n) {
    throw new Error('Input USDC amount must be greater than zero.')
  }
  if (minStockOutRaw <= 0n) {
    throw new Error('Minimum stock output amount must be greater than zero (slippage protection required).')
  }

  // Mainnet write guard
  if (chainId === BASE_MAINNET_CHAIN_ID) {
    throw new MainnetWriteForbiddenError(
      'Cannot construct Mainnet swap transaction: Base Mainnet write operations are strictly prohibited in this phase.'
    )
  }

  const deadline = BigInt(Math.floor(Date.now() / 1000) + deadlineMinutes * 60)
  const routes = [
    {
      from: BASE_USDC_ADDRESS,
      to: stockAddress,
      stable: false, // B20 volatile pool
    },
  ]

  const rawData = encodeFunctionData({
    abi: AERODROME_ROUTER_SWAP_ABI,
    functionName: 'swapExactTokensForTokens',
    args: [usdcAmountInRaw, minStockOutRaw, routes, recipient, deadline],
  })
  const data = appendBuilderAttribution(rawData, chainId)

  return {
    to: AERODROME_ROUTER_ADDRESS,
    data,
    value: 0n,
    gasEstimate: 165_000n,
    chainId,
    description: `Buy ${stockSymbol} via Aerodrome Router V2 with 0.5% slippage protection`,
    spenderAddress: AERODROME_ROUTER_ADDRESS,
    isExactApproval: false,
  }
}

/**
 * Builds an Aerodrome SELL transaction (B20 Stock Token -> USDC)
 */
export function buildAerodromeSellTx(params: {
  stockAddress: `0x${string}`
  stockAmountInRaw: bigint
  minUsdcOutRaw: bigint
  recipient: `0x${string}`
  chainId: number
  stockSymbol: string
  deadlineMinutes?: number
}): ConstructedTransaction {
  const {
    stockAddress,
    stockAmountInRaw,
    minUsdcOutRaw,
    recipient,
    chainId,
    stockSymbol,
    deadlineMinutes = 10,
  } = params

  if (stockAmountInRaw <= 0n) {
    throw new Error('Input stock amount must be greater than zero.')
  }
  if (minUsdcOutRaw <= 0n) {
    throw new Error('Minimum USDC output amount must be greater than zero (slippage protection required).')
  }

  // Mainnet write guard
  if (chainId === BASE_MAINNET_CHAIN_ID) {
    throw new MainnetWriteForbiddenError(
      'Cannot construct Mainnet swap transaction: Base Mainnet write operations are strictly prohibited in this phase.'
    )
  }

  const deadline = BigInt(Math.floor(Date.now() / 1000) + deadlineMinutes * 60)
  const routes = [
    {
      from: stockAddress,
      to: BASE_USDC_ADDRESS,
      stable: false,
    },
  ]

  const rawData2 = encodeFunctionData({
    abi: AERODROME_ROUTER_SWAP_ABI,
    functionName: 'swapExactTokensForTokens',
    args: [stockAmountInRaw, minUsdcOutRaw, routes, recipient, deadline],
  })
  const sellData = appendBuilderAttribution(rawData2, chainId)

  return {
    to: AERODROME_ROUTER_ADDRESS,
    data: sellData,
    value: 0n,
    gasEstimate: 165_000n,
    chainId,
    description: `Sell ${stockSymbol} for USDC via Aerodrome Router V2 with slippage protection`,
    spenderAddress: AERODROME_ROUTER_ADDRESS,
    isExactApproval: false,
  }
}
