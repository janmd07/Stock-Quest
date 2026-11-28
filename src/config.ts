/**
 * wagmi configuration for StockQuest
 * Dual-Chain Testnet Integration:
 * - Base Sepolia (Primary - Chain ID: 84532)
 * - Arc Testnet (Secondary - Chain ID: 5042002)
 */

import { http, createConfig } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { base } from 'viem/chains'
import { registerChain } from './tracing'
import {
  BASE_SEPOLIA_CONFIG,
  ARC_TESTNET_CONFIG,
  viemBaseSepolia,
  viemArcTestnet,
} from './lib/web3/networks'

// Pre-register chain RPC URLs so trace events show correct chain names immediately
registerChain(BASE_SEPOLIA_CONFIG.chainId, BASE_SEPOLIA_CONFIG.rpcUrl)
registerChain(ARC_TESTNET_CONFIG.chainId, ARC_TESTNET_CONFIG.rpcUrl)
registerChain(base.id, 'https://mainnet.base.org')

export const config = createConfig({
  chains: [viemBaseSepolia, viemArcTestnet, base],
  connectors: [injected()],
  transports: {
    [BASE_SEPOLIA_CONFIG.chainId]: http(BASE_SEPOLIA_CONFIG.rpcUrl),
    [ARC_TESTNET_CONFIG.chainId]: http(ARC_TESTNET_CONFIG.rpcUrl),
    [base.id]: http('https://mainnet.base.org'),
  },
})
