/**
 * B20 Smart Contract & Wallet Holdings Reader
 * Phase 8.1: B20 Standard Integration
 * 
 * Specifications:
 * - Reads B20 onchain metadata: decimals, uiMultiplier, totalSupply, totalSupplyUI.
 * - Handles ERC-8056 UI multipliers dynamically:
 *     shareEquivalent = (rawBalance * uiMultiplier) / 1e18
 * - Reads actual wallet holdings (balanceOf and balanceOfUI) on Base Mainnet (Chain ID 8453).
 * - Safe handling of RPC errors, contract reverts, and unavailable methods.
 * - Never assumes standard ERC-20 balanceOf represents share-equivalent holdings.
 */

import { createPublicClient, http, fallback, parseAbi } from 'viem'
import { base } from 'viem/chains'
import { BASE_MAINNET_FALLBACK_RPCS, BASE_MAINNET_RPC } from './canonicalRegistry'
import type { WalletB20Holding, BaseTokenizedStock } from './types'

export type ContractReaderClient = {
  readContract: (params: {
    address: `0x${string}`
    abi: readonly unknown[]
    functionName: string
    args?: readonly unknown[]
  }) => Promise<unknown>
}

export const B20_ABI = parseAbi([
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function uiMultiplier() view returns (uint256)',
  'function totalSupplyUI() view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
  'function balanceOfUI(address account) view returns (uint256)',
  'function paused() view returns (bool)',
])

/**
 * Dedicated read-only Viem client targeting Base Mainnet (Chain ID: 8453)
 */
export const baseMainnetPublicClient = createPublicClient({
  chain: base,
  transport: fallback([
    http(BASE_MAINNET_RPC),
    ...BASE_MAINNET_FALLBACK_RPCS.map((url) => http(url)),
  ]),
})

export interface B20OnchainMetadata {
  name: string
  symbol: string
  decimals: number
  totalSupply: bigint
  uiMultiplierWad: bigint
  multiplierRatio: number
  totalSupplyUI: bigint
  isPaused: boolean
  isSupported: boolean
}

/**
 * Calculates share-equivalent balances from raw units and WAD multiplier.
 * Formula: shareUnits = (rawBalance * uiMultiplierWad) / (10^18)
 */
export function calculateShareEquivalent(
  rawBalance: bigint,
  decimals: number,
  uiMultiplierWad: bigint
): {
  rawUnits: number
  shareUnits: number
  multiplierRatio: number
} {
  const decFactor = 10n ** BigInt(Math.max(0, decimals))
  const wad = 10n ** 18n

  // Floating raw units
  const rawUnits = Number(rawBalance) / Number(decFactor)

  // High-precision share units via BigInt
  const shareBig = (rawBalance * uiMultiplierWad) / wad
  const shareUnits = Number(shareBig) / Number(decFactor)

  const multiplierRatio = Number(uiMultiplierWad) / 1e18

  return {
    rawUnits,
    shareUnits,
    multiplierRatio,
  }
}

/**
 * Normalizes a raw bigint balance into human-readable units based on decimals
 */
export function normalizeTokenDecimals(rawBalance: bigint, decimals: number = 8): number {
  if (rawBalance === 0n) return 0
  const factor = 10n ** BigInt(decimals)
  const integerPart = rawBalance / factor
  const fractionalPart = rawBalance % factor
  const fractionStr = fractionalPart.toString().padStart(decimals, '0')
  return parseFloat(`${integerPart.toString()}.${fractionStr}`)
}

/**
 * Safely reads B20 onchain metadata for a contract address on Base Mainnet.
 * Never throws unhandled exceptions; returns safe fallback on error.
 */
export async function readB20Metadata(
  client: ContractReaderClient = baseMainnetPublicClient,
  contractAddress: `0x${string}`
): Promise<B20OnchainMetadata> {
  const fallbackResult: B20OnchainMetadata = {
    name: 'Unknown Asset',
    symbol: 'B20',
    decimals: 8,
    totalSupply: 0n,
    uiMultiplierWad: 10n ** 18n,
    multiplierRatio: 1.0,
    totalSupplyUI: 0n,
    isPaused: false,
    isSupported: false,
  }

  try {
    const [decimalsRes, totalSupplyRes, multiplierRes, totalSupplyUIRes] = await Promise.allSettled([
      client.readContract({
        address: contractAddress,
        abi: B20_ABI,
        functionName: 'decimals',
      }),
      client.readContract({
        address: contractAddress,
        abi: B20_ABI,
        functionName: 'totalSupply',
      }),
      client.readContract({
        address: contractAddress,
        abi: B20_ABI,
        functionName: 'uiMultiplier',
      }),
      client.readContract({
        address: contractAddress,
        abi: B20_ABI,
        functionName: 'totalSupplyUI',
      }),
    ])

    const decimals = decimalsRes.status === 'fulfilled' ? Number(decimalsRes.value) : 8
    const totalSupply = totalSupplyRes.status === 'fulfilled' ? (totalSupplyRes.value as bigint) : 0n
    const uiMultiplierWad = multiplierRes.status === 'fulfilled' ? (multiplierRes.value as bigint) : 10n ** 18n
    const totalSupplyUI = totalSupplyUIRes.status === 'fulfilled' ? (totalSupplyUIRes.value as bigint) : totalSupply

    const multiplierRatio = Number(uiMultiplierWad) / 1e18

    // Optional paused check
    let isPaused = false
    try {
      isPaused = Boolean(
        await client.readContract({
          address: contractAddress,
          abi: B20_ABI,
          functionName: 'paused',
        })
      )
    } catch {
      // paused function is not implemented or reverted; default to false
      isPaused = false
    }

    return {
      name: 'B20 Stock',
      symbol: 'B20',
      decimals,
      totalSupply,
      uiMultiplierWad,
      multiplierRatio,
      totalSupplyUI,
      isPaused,
      isSupported: decimalsRes.status === 'fulfilled',
    }
  } catch {
    return fallbackResult
  }
}

/**
 * Reads actual wallet holdings for a specific token contract on Base Mainnet.
 * Safely calls balanceOf and balanceOfUI.
 */
export async function readWalletB20Holding(
  client: ContractReaderClient = baseMainnetPublicClient,
  stock: BaseTokenizedStock,
  walletAddress: `0x${string}`
): Promise<WalletB20Holding> {
  const fallbackHolding: WalletB20Holding = {
    contractAddress: stock.contractAddress,
    symbol: stock.symbol,
    name: stock.name,
    rawBalance: 0n,
    normalizedRawUnits: 0,
    uiMultiplier: stock.multiplier || 1.0,
    shareEquivalentBalance: 0,
    estimatedValueUsd: null,
    isLoading: false,
    error: null,
  }

  try {
    // Attempt parallel read of balanceOf and balanceOfUI
    const [balanceRes, balanceUIRes, multiplierRes] = await Promise.allSettled([
      client.readContract({
        address: stock.contractAddress,
        abi: B20_ABI,
        functionName: 'balanceOf',
        args: [walletAddress],
      }),
      client.readContract({
        address: stock.contractAddress,
        abi: B20_ABI,
        functionName: 'balanceOfUI',
        args: [walletAddress],
      }),
      client.readContract({
        address: stock.contractAddress,
        abi: B20_ABI,
        functionName: 'uiMultiplier',
      }),
    ])

    if (balanceRes.status !== 'fulfilled') {
      return {
        ...fallbackHolding,
        error: 'Contract balance read failed or address not deployed on Base Mainnet',
      }
    }

    const rawBalance = balanceRes.value as bigint
    const decimals = stock.decimals || 8
    const normalizedRawUnits = normalizeTokenDecimals(rawBalance, decimals)

    let uiMultiplier = stock.multiplier || 1.0
    if (multiplierRes.status === 'fulfilled' && typeof multiplierRes.value === 'bigint') {
      uiMultiplier = Number(multiplierRes.value) / 1e18
    }

    let shareEquivalentBalance: number
    if (balanceUIRes.status === 'fulfilled' && typeof balanceUIRes.value === 'bigint') {
      shareEquivalentBalance = normalizeTokenDecimals(balanceUIRes.value, decimals)
    } else {
      shareEquivalentBalance = normalizedRawUnits * uiMultiplier
    }

    return {
      contractAddress: stock.contractAddress,
      symbol: stock.symbol,
      name: stock.name,
      rawBalance,
      normalizedRawUnits,
      uiMultiplier,
      shareEquivalentBalance,
      estimatedValueUsd: null,
      isLoading: false,
      error: null,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'RPC error'
    return {
      ...fallbackHolding,
      error: msg,
    }
  }
}

/**
 * Batch reads wallet holdings across multiple token contracts.
 * Splits into batches to prevent RPC rate limiting.
 */
export async function batchReadWalletB20Holdings(
  client: ContractReaderClient = baseMainnetPublicClient,
  stocks: BaseTokenizedStock[],
  walletAddress: `0x${string}`,
  batchSize: number = 8
): Promise<Record<string, WalletB20Holding>> {
  const results: Record<string, WalletB20Holding> = {}

  for (let i = 0; i < stocks.length; i += batchSize) {
    const chunk = stocks.slice(i, i + batchSize)
    const promises = chunk.map((s) => readWalletB20Holding(client, s, walletAddress))
    const holdings = await Promise.all(promises)
    for (const h of holdings) {
      results[h.contractAddress.toLowerCase()] = h
    }
  }

  return results
}
