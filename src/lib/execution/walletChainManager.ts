/**
 * Wallet & Chain Manager
 * Phase 8.3.2: User-Authorized Non-Custodial Execution Engine
 * 
 * Strict specifications:
 * - Detects Base Mainnet (8453) vs Base Sepolia (84532).
 * - Read-only token balance, native ETH gas balance, and allowance inspection.
 * - Disconnect & wallet-change handling without persisting stale addresses.
 * - Never assumes a wallet is connected from localStorage alone.
 */

import { createPublicClient, http, fallback, parseAbi, formatUnits } from 'viem'
import { base, baseSepolia } from 'viem/chains'
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
} from './types'

export const BASE_SEPOLIA_RPC = 'https://sepolia.base.org'
export const BASE_SEPOLIA_FALLBACK_RPCS = [
  'https://base-sepolia-rpc.publicnode.com',
  'https://sepolia.base.org',
]

export const BASE_MAINNET_EXPLORER = 'https://basescan.org'
export const BASE_SEPOLIA_EXPLORER = 'https://sepolia.basescan.org'

export const ERC20_READ_ABI = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
])

/**
 * Public client for Base Mainnet (Chain ID 8453)
 */
export const baseMainnetClient = createPublicClient({
  chain: base,
  transport: fallback([
    http('https://mainnet.base.org'),
    http('https://base.llamarpc.com'),
    http('https://1rpc.io/base'),
  ]),
})

/**
 * Public client for Base Sepolia Testnet (Chain ID 84532)
 */
export const baseSepoliaClient = createPublicClient({
  chain: baseSepolia,
  transport: fallback([
    http(BASE_SEPOLIA_RPC),
    ...BASE_SEPOLIA_FALLBACK_RPCS.map((url) => http(url)),
  ]),
})

export function getPublicClientForChain(chainId: number) {
  if (chainId === BASE_SEPOLIA_CHAIN_ID) {
    return baseSepoliaClient
  }
  return baseMainnetClient
}

export function isSupportedExecutionChain(chainId?: number): boolean {
  return chainId === BASE_MAINNET_CHAIN_ID || chainId === BASE_SEPOLIA_CHAIN_ID
}

export function getChainName(chainId?: number): string {
  if (chainId === BASE_MAINNET_CHAIN_ID) return 'Base Mainnet'
  if (chainId === BASE_SEPOLIA_CHAIN_ID) return 'Base Sepolia'
  return 'Unsupported Network'
}

export function getExplorerTxUrl(txHash: string, chainId: number = BASE_MAINNET_CHAIN_ID): string {
  const base = chainId === BASE_SEPOLIA_CHAIN_ID ? BASE_SEPOLIA_EXPLORER : BASE_MAINNET_EXPLORER
  return `${base}/tx/${txHash}`
}

export function getExplorerAddressUrl(address: string, chainId: number = BASE_MAINNET_CHAIN_ID): string {
  const base = chainId === BASE_SEPOLIA_CHAIN_ID ? BASE_SEPOLIA_EXPLORER : BASE_MAINNET_EXPLORER
  return `${base}/address/${address}`
}

/**
 * Reads user's native gas balance (ETH) in raw BigInt and formatted units
 */
export async function fetchNativeGasBalance(
  account: `0x${string}`,
  chainId: number = BASE_MAINNET_CHAIN_ID
): Promise<{ raw: bigint; formatted: string }> {
  try {
    const client = getPublicClientForChain(chainId)
    const raw = await client.getBalance({ address: account })
    const formatted = Number(formatUnits(raw, 18)).toFixed(5)
    return { raw, formatted }
  } catch {
    return { raw: 0n, formatted: '0.00000' }
  }
}

/**
 * Reads user's ERC-20 token balance in raw BigInt and formatted units
 */
export async function fetchTokenBalance(
  tokenAddress: `0x${string}`,
  account: `0x${string}`,
  decimals: number = 8,
  chainId: number = BASE_MAINNET_CHAIN_ID
): Promise<{ raw: bigint; formatted: string }> {
  try {
    const client = getPublicClientForChain(chainId)
    const raw = await client.readContract({
      address: tokenAddress,
      abi: ERC20_READ_ABI,
      functionName: 'balanceOf',
      args: [account],
    }) as bigint
    const formatted = formatUnits(raw, decimals)
    return { raw, formatted }
  } catch {
    return { raw: 0n, formatted: '0' }
  }
}

/**
 * Reads user's current ERC-20 allowance granted to an exact spender
 */
export async function fetchTokenAllowance(
  tokenAddress: `0x${string}`,
  account: `0x${string}`,
  spenderAddress: `0x${string}`,
  decimals: number = 8,
  chainId: number = BASE_MAINNET_CHAIN_ID
): Promise<{ raw: bigint; formatted: string }> {
  try {
    const client = getPublicClientForChain(chainId)
    const raw = await client.readContract({
      address: tokenAddress,
      abi: ERC20_READ_ABI,
      functionName: 'allowance',
      args: [account, spenderAddress],
    }) as bigint
    const formatted = formatUnits(raw, decimals)
    return { raw, formatted }
  } catch {
    return { raw: 0n, formatted: '0' }
  }
}
