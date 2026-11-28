/**
 * StockQuest Dual-Chain Network Configuration
 * Phase 7: Real Blockchain Integration
 * 
 * Configured Networks:
 * 1. Base Sepolia (Primary) - Chain ID: 84532 (0x14a34)
 * 2. Arc Testnet (Secondary) - Chain ID: 5042002 (0x4CEF52)
 * 
 * Strict testnet only; no Mainnet interaction.
 */

import { defineChain } from 'viem'

export interface SupportedNetworkConfig {
  id: 'base-sepolia' | 'arc-testnet'
  name: string
  chainId: number
  hexChainId: `0x${string}`
  rpcUrl: string
  fallbackRpcUrls: string[]
  nativeCurrency: {
    name: string
    symbol: string
    decimals: number
  }
  blockExplorers: {
    default: {
      name: string
      url: string
    }
  }
  isPrimary: boolean
  isTestnet: true
  badge: string
  description: string
  color: string
}

export const BASE_SEPOLIA_CONFIG: SupportedNetworkConfig = {
  id: 'base-sepolia',
  name: 'Base Sepolia',
  chainId: 84532,
  hexChainId: '0x14a34',
  rpcUrl: 'https://sepolia.base.org',
  fallbackRpcUrls: [
    'https://base-sepolia-rpc.publicnode.com',
    'https://sepolia.base.org',
  ],
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  blockExplorers: {
    default: {
      name: 'BaseScan Sepolia',
      url: 'https://sepolia-explorer.base.org',
    },
  },
  isPrimary: true,
  isTestnet: true,
  badge: 'Primary Testnet',
  description: 'Ethereum L2 testnet for primary portfolio registration and verification.',
  color: '#0052FF',
}

export const ARC_TESTNET_CONFIG: SupportedNetworkConfig = {
  id: 'arc-testnet',
  name: 'Arc Testnet',
  chainId: 5042002,
  hexChainId: '0x4CEF52',
  rpcUrl: 'https://rpc.testnet.arc.io',
  fallbackRpcUrls: [
    'https://rpc.testnet.arc.io',
  ],
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 18, // Arc testnet native gas token has 18 decimals
  },
  blockExplorers: {
    default: {
      name: 'Arc Explorer',
      url: 'https://explorer.testnet.arc.io',
    },
  },
  isPrimary: false,
  isTestnet: true,
  badge: 'Secondary Testnet',
  description: 'High-speed testnet environment with native USDC gas for onchain records.',
  color: '#2F6BFF',
}

export const SUPPORTED_NETWORKS: SupportedNetworkConfig[] = [
  BASE_SEPOLIA_CONFIG,
  ARC_TESTNET_CONFIG,
]

export const SUPPORTED_CHAIN_IDS = [
  BASE_SEPOLIA_CONFIG.chainId,
  ARC_TESTNET_CONFIG.chainId,
] as const

export type SupportedChainId = typeof SUPPORTED_CHAIN_IDS[number]

/**
 * Viem Chain definitions for wagmi
 */
export const viemBaseSepolia = defineChain({
  id: BASE_SEPOLIA_CONFIG.chainId,
  name: BASE_SEPOLIA_CONFIG.name,
  nativeCurrency: BASE_SEPOLIA_CONFIG.nativeCurrency,
  rpcUrls: {
    default: { http: [BASE_SEPOLIA_CONFIG.rpcUrl] },
  },
  blockExplorers: {
    default: {
      name: BASE_SEPOLIA_CONFIG.blockExplorers.default.name,
      url: BASE_SEPOLIA_CONFIG.blockExplorers.default.url,
    },
  },
  testnet: true,
})

export const viemArcTestnet = defineChain({
  id: ARC_TESTNET_CONFIG.chainId,
  name: ARC_TESTNET_CONFIG.name,
  nativeCurrency: ARC_TESTNET_CONFIG.nativeCurrency,
  rpcUrls: {
    default: { http: [ARC_TESTNET_CONFIG.rpcUrl] },
  },
  blockExplorers: {
    default: {
      name: ARC_TESTNET_CONFIG.blockExplorers.default.name,
      url: ARC_TESTNET_CONFIG.blockExplorers.default.url,
    },
  },
  testnet: true,
})

/**
 * Helpers
 */
export function getNetworkConfig(chainId: number | undefined): SupportedNetworkConfig | undefined {
  if (!chainId) return undefined
  return SUPPORTED_NETWORKS.find((n) => n.chainId === chainId)
}

export function isSupportedChain(chainId: number | undefined): chainId is SupportedChainId {
  if (!chainId) return false
  return SUPPORTED_CHAIN_IDS.includes(chainId as SupportedChainId)
}

export function getNetworkById(id: string): SupportedNetworkConfig {
  return SUPPORTED_NETWORKS.find((n) => n.id === id) || BASE_SEPOLIA_CONFIG
}

export function getExplorerTxUrl(chainId: number, txHash: string): string {
  const net = getNetworkConfig(chainId)
  if (!net) return `https://sepolia-explorer.base.org/tx/${txHash}`
  return `${net.blockExplorers.default.url.replace(/\/$/, '')}/tx/${txHash}`
}

export function getExplorerAddressUrl(chainId: number, address: string): string {
  const net = getNetworkConfig(chainId)
  if (!net) return `https://sepolia-explorer.base.org/address/${address}`
  return `${net.blockExplorers.default.url.replace(/\/$/, '')}/address/${address}`
}
