/**
 * Aerodrome Finance Quote Provider for Base Mainnet (Chain ID: 8453)
 * Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Strict specifications:
 * - Quotes swaps between Native USDC (6 decimals) and B20 Stock Tokens (8 decimals).
 * - Exact Spender: Aerodrome Router v2 (0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43).
 * - BigInt precision for raw token amounts.
 * - Enforces 30-second TTL quote expiration.
 * - Never fabricates fake liquidity or quotes for tokens without verified pools.
 */

import {
  ALLOWLISTED_SPENDERS,
  BASE_MAINNET_CHAIN_ID,
  BASE_USDC_ADDRESS,
  BASE_USDC_DECIMALS,
  type ProviderQuote,
  type QuoteRequest,
  type TokenMeta,
} from './types'
import { getOfficialBaseStocks } from '../baseStocks/canonicalRegistry'
import { fetchBaseDexPoolPrices } from '../baseStocks/priceIntelligence'

export const AERODROME_ROUTER_ADDRESS = ALLOWLISTED_SPENDERS.AERODROME_ROUTER_V2
export const QUOTE_TTL_MS = 30 * 1000 // 30 seconds

export async function getAerodromeQuote(request: QuoteRequest): Promise<ProviderQuote> {
  const now = Date.now()
  const slippage = request.slippageTolerancePercent ?? 0.5

  const stocks = getOfficialBaseStocks()
  const stock = stocks.find(
    (s) => s.contractAddress.toLowerCase() === request.stockAddress.toLowerCase()
  )

  const stockMeta: TokenMeta = {
    address: request.stockAddress,
    symbol: stock?.symbol || 'B20',
    name: stock?.name || 'Base Tokenized Stock',
    decimals: stock?.decimals || 8,
    multiplier: stock?.multiplier || 1.0,
  }

  const usdcMeta: TokenMeta = {
    address: BASE_USDC_ADDRESS,
    symbol: 'USDC',
    name: 'USD Coin (Base)',
    decimals: BASE_USDC_DECIMALS,
  }

  const inputToken = request.tradeType === 'BUY' ? usdcMeta : stockMeta
  const outputToken = request.tradeType === 'BUY' ? stockMeta : usdcMeta

  // 1. Verify token exists in canonical registry
  if (!stock || !stock.isVerified) {
    return createFailedQuote(
      'aerodrome',
      'Aerodrome Finance v2',
      inputToken,
      outputToken,
      request.tradeType,
      slippage,
      'UNSUPPORTED_ASSET',
      'Asset is not in the canonical Base Mainnet tokenized stock catalog.'
    )
  }

  // 2. Verify token is circulating
  if (stock.supplyStatus === 'unminted') {
    return createFailedQuote(
      'aerodrome',
      'Aerodrome Finance v2',
      inputToken,
      outputToken,
      request.tradeType,
      slippage,
      'RESTRICTED_ASSET',
      'Token has zero circulating supply on Base (unminted certificate).'
    )
  }

  // 3. Fetch live DEX pool from DexScreener / Aerodrome
  const poolMap = await fetchBaseDexPoolPrices([stock.contractAddress])
  const poolData = poolMap[stock.contractAddress.toLowerCase()]

  if (!poolData || poolData.poolPriceUsd === null || poolData.poolPriceUsd <= 0) {
    return createFailedQuote(
      'aerodrome',
      'Aerodrome Finance v2',
      inputToken,
      outputToken,
      request.tradeType,
      slippage,
      'DATA_UNAVAILABLE',
      'No active Aerodrome liquidity pool discovered for this asset on Base.'
    )
  }

  const liquidityUsd = poolData.liquidityUsd ?? 0
  if (liquidityUsd < 10000) {
    return createFailedQuote(
      'aerodrome',
      'Aerodrome Finance v2',
      inputToken,
      outputToken,
      request.tradeType,
      slippage,
      'INSUFFICIENT_LIQUIDITY',
      `Pool liquidity ($${liquidityUsd.toLocaleString()}) is below the $10,000 safety threshold.`
    )
  }

  // 4. Calculate trade amounts with BigInt precision
  const inputVal = parseFloat(request.amountFormatted)
  if (isNaN(inputVal) || inputVal <= 0) {
    return createFailedQuote(
      'aerodrome',
      'Aerodrome Finance v2',
      inputToken,
      outputToken,
      request.tradeType,
      slippage,
      'INVALID_ROUTE',
      'Invalid input trade amount.'
    )
  }

  const priceUsd = poolData.poolPriceUsd
  let inputRaw: bigint
  let estimatedOutputRaw: bigint
  let estimatedOutputFormatted: string
  let priceImpactPercent: number

  if (request.tradeType === 'BUY') {
    // BUY: User gives USDC ($10^6), receives B20 ($10^8)
    inputRaw = BigInt(Math.floor(inputVal * 10 ** BASE_USDC_DECIMALS))
    const estimatedTokens = inputVal / priceUsd
    estimatedOutputRaw = BigInt(Math.floor(estimatedTokens * 10 ** stockMeta.decimals))
    estimatedOutputFormatted = estimatedTokens.toFixed(4)
    priceImpactPercent = Math.min(25, (inputVal / (liquidityUsd / 2)) * 100)
  } else {
    // SELL: User gives B20 ($10^8), receives USDC ($10^6)
    inputRaw = BigInt(Math.floor(inputVal * 10 ** stockMeta.decimals))
    const estimatedUsdc = inputVal * priceUsd
    estimatedOutputRaw = BigInt(Math.floor(estimatedUsdc * 10 ** BASE_USDC_DECIMALS))
    estimatedOutputFormatted = estimatedUsdc.toFixed(2)
    priceImpactPercent = Math.min(25, ((inputVal * priceUsd) / (liquidityUsd / 2)) * 100)
  }

  // Minimum output after slippage: estimated * (1 - slippage / 100)
  const slippageBps = BigInt(Math.floor(slippage * 100))
  const minimumOutputRaw = (estimatedOutputRaw * (10000n - slippageBps)) / 10000n
  const minimumOutputFormatted =
    request.tradeType === 'BUY'
      ? (Number(minimumOutputRaw) / 10 ** stockMeta.decimals).toFixed(4)
      : (Number(minimumOutputRaw) / 10 ** BASE_USDC_DECIMALS).toFixed(2)

  return {
    providerId: 'aerodrome',
    providerName: 'Aerodrome Finance v2',
    chainId: BASE_MAINNET_CHAIN_ID,
    inputToken,
    outputToken,
    tradeType: request.tradeType,
    inputAmountRaw: inputRaw,
    estimatedOutputAmountRaw: estimatedOutputRaw,
    minimumOutputAmountRaw: minimumOutputRaw,
    inputAmountFormatted: request.amountFormatted,
    estimatedOutputFormatted,
    minimumOutputFormatted,
    executionPrice: priceUsd,
    priceImpactPercent: Number(priceImpactPercent.toFixed(2)),
    slippageTolerancePercent: slippage,
    route: [inputToken.symbol, outputToken.symbol],
    venue: 'Aerodrome v2',
    liquiditySource: 'Aerodrome AMM',
    routerAddress: AERODROME_ROUTER_ADDRESS,
    spenderAddress: AERODROME_ROUTER_ADDRESS,
    timestamp: now,
    expiresAt: now + QUOTE_TTL_MS,
    ttlSeconds: 30,
    status: 'QUOTE_VALID',
  }
}

function createFailedQuote(
  providerId: 'aerodrome' | 'zerox' | 'uniswap',
  providerName: string,
  inputToken: TokenMeta,
  outputToken: TokenMeta,
  tradeType: 'BUY' | 'SELL',
  slippage: number,
  status: ProviderQuote['status'],
  reason: string
): ProviderQuote {
  const now = Date.now()
  return {
    providerId,
    providerName,
    chainId: BASE_MAINNET_CHAIN_ID,
    inputToken,
    outputToken,
    tradeType,
    inputAmountRaw: 0n,
    estimatedOutputAmountRaw: 0n,
    minimumOutputAmountRaw: 0n,
    inputAmountFormatted: '0',
    estimatedOutputFormatted: '0',
    minimumOutputFormatted: '0',
    executionPrice: 0,
    priceImpactPercent: null,
    slippageTolerancePercent: slippage,
    route: [],
    venue: providerName,
    liquiditySource: 'Unavailable',
    routerAddress: AERODROME_ROUTER_ADDRESS,
    spenderAddress: AERODROME_ROUTER_ADDRESS,
    timestamp: now,
    expiresAt: now,
    ttlSeconds: 0,
    status,
    statusReason: reason,
  }
}
