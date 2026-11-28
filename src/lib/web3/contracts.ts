/**
 * StockQuest Portfolio Registry Contract Definitions & ABI
 * Chain-specific contract addresses and interface definition.
 */

import type { Abi } from 'viem'
import { BASE_SEPOLIA_CONFIG, ARC_TESTNET_CONFIG } from './networks'

export const STOCK_QUEST_PORTFOLIO_REGISTRY_ABI = [
  {
    type: 'function',
    name: 'registerPortfolio',
    inputs: [
      { name: 'portfolioId', type: 'string', internalType: 'string' },
      { name: 'configHash', type: 'bytes32', internalType: 'bytes32' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'updatePortfolio',
    inputs: [
      { name: 'portfolioId', type: 'string', internalType: 'string' },
      { name: 'newConfigHash', type: 'bytes32', internalType: 'bytes32' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'deactivatePortfolio',
    inputs: [
      { name: 'portfolioId', type: 'string', internalType: 'string' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'getPortfolio',
    inputs: [
      { name: 'owner', type: 'address', internalType: 'address' },
      { name: 'portfolioId', type: 'string', internalType: 'string' },
    ],
    outputs: [
      {
        name: '',
        type: 'tuple',
        internalType: 'struct StockQuestPortfolioRegistry.PortfolioRecord',
        components: [
          { name: 'portfolioId', type: 'string', internalType: 'string' },
          { name: 'owner', type: 'address', internalType: 'address' },
          { name: 'configHash', type: 'bytes32', internalType: 'bytes32' },
          { name: 'version', type: 'uint256', internalType: 'uint256' },
          { name: 'createdAt', type: 'uint256', internalType: 'uint256' },
          { name: 'updatedAt', type: 'uint256', internalType: 'uint256' },
          { name: 'active', type: 'bool', internalType: 'bool' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'hasPortfolio',
    inputs: [
      { name: 'owner', type: 'address', internalType: 'address' },
      { name: 'portfolioId', type: 'string', internalType: 'string' },
    ],
    outputs: [{ name: '', type: 'bool', internalType: 'bool' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getUserPortfolioIds',
    inputs: [{ name: 'owner', type: 'address', internalType: 'address' }],
    outputs: [{ name: '', type: 'string[]', internalType: 'string[]' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getUserPortfolioCount',
    inputs: [{ name: 'owner', type: 'address', internalType: 'address' }],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'totalRegistrations',
    inputs: [],
    outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'event',
    name: 'PortfolioRegistered',
    inputs: [
      { name: 'owner', type: 'address', indexed: true, internalType: 'address' },
      { name: 'portfolioIdKey', type: 'string', indexed: true, internalType: 'string' },
      { name: 'portfolioId', type: 'string', indexed: false, internalType: 'string' },
      { name: 'configHash', type: 'bytes32', indexed: false, internalType: 'bytes32' },
      { name: 'version', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'timestamp', type: 'uint256', indexed: false, internalType: 'uint256' },
    ],
    anonymous: false,
  },
  {
    type: 'event',
    name: 'PortfolioUpdated',
    inputs: [
      { name: 'owner', type: 'address', indexed: true, internalType: 'address' },
      { name: 'portfolioIdKey', type: 'string', indexed: true, internalType: 'string' },
      { name: 'portfolioId', type: 'string', indexed: false, internalType: 'string' },
      { name: 'previousHash', type: 'bytes32', indexed: false, internalType: 'bytes32' },
      { name: 'newHash', type: 'bytes32', indexed: false, internalType: 'bytes32' },
      { name: 'version', type: 'uint256', indexed: false, internalType: 'uint256' },
      { name: 'timestamp', type: 'uint256', indexed: false, internalType: 'uint256' },
    ],
    anonymous: false,
  },
  {
    type: 'event',
    name: 'PortfolioDeactivated',
    inputs: [
      { name: 'owner', type: 'address', indexed: true, internalType: 'address' },
      { name: 'portfolioIdKey', type: 'string', indexed: true, internalType: 'string' },
      { name: 'portfolioId', type: 'string', indexed: false, internalType: 'string' },
      { name: 'timestamp', type: 'uint256', indexed: false, internalType: 'uint256' },
    ],
    anonymous: false,
  },
  {
    type: 'error',
    name: 'EmptyPortfolioId',
    inputs: [],
  },
  {
    type: 'error',
    name: 'PortfolioIdTooLong',
    inputs: [],
  },
  {
    type: 'error',
    name: 'EmptyConfigHash',
    inputs: [],
  },
  {
    type: 'error',
    name: 'PortfolioAlreadyExists',
    inputs: [
      { name: 'owner', type: 'address', internalType: 'address' },
      { name: 'portfolioId', type: 'string', internalType: 'string' },
    ],
  },
  {
    type: 'error',
    name: 'PortfolioNotFound',
    inputs: [
      { name: 'owner', type: 'address', internalType: 'address' },
      { name: 'portfolioId', type: 'string', internalType: 'string' },
    ],
  },
  {
    type: 'error',
    name: 'Unauthorized',
    inputs: [
      { name: 'caller', type: 'address', internalType: 'address' },
      { name: 'expectedOwner', type: 'address', internalType: 'address' },
    ],
  },
  {
    type: 'error',
    name: 'IdenticalConfigHash',
    inputs: [],
  },
] as const satisfies Abi

/**
 * Onchain Portfolio Record Interface matching contract struct
 */
export interface OnchainPortfolioRecord {
  portfolioId: string
  owner: `0x${string}`
  configHash: `0x${string}`
  version: bigint
  createdAt: bigint
  updatedAt: bigint
  active: boolean
}

/**
 * Registry addresses per testnet network.
 * Can be overridden via environment variables.
 * If unset, registry status is explicitly flagged as "Awaiting Deployment".
 */
// Safe environment variable accessor for both Vite browser and Node.js CLI runtime
const getEnvVar = (viteKey: string, nodeKey: string): string | undefined => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[viteKey]) {
    return import.meta.env[viteKey]
  }
  if (typeof process !== 'undefined' && process.env && process.env[nodeKey]) {
    return process.env[nodeKey]
  }
  return undefined
}

export const REGISTRY_CONTRACT_ADDRESSES: Record<number, `0x${string}` | null> = {
  // Base Sepolia (Chain ID: 84532)
  [BASE_SEPOLIA_CONFIG.chainId]: (getEnvVar('VITE_BASE_SEPOLIA_REGISTRY_ADDRESS', 'BASE_SEPOLIA_REGISTRY_ADDRESS') as `0x${string}`) || null,
  // Arc Testnet (Chain ID: 5042002)
  [ARC_TESTNET_CONFIG.chainId]: (getEnvVar('VITE_ARC_TESTNET_REGISTRY_ADDRESS', 'ARC_TESTNET_REGISTRY_ADDRESS') as `0x${string}`) || null,
}

export function getRegistryAddress(chainId: number): `0x${string}` | null {
  return REGISTRY_CONTRACT_ADDRESSES[chainId] || null
}

export function isRegistryDeployed(chainId: number): boolean {
  const addr = getRegistryAddress(chainId)
  return !!addr && addr.startsWith('0x') && addr.length === 42
}
