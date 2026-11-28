import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Power,
  RefreshCw,
  Wallet,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAccount, useBalance, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import {
  BASE_SEPOLIA_CONFIG,
  ARC_TESTNET_CONFIG,
  getExplorerAddressUrl,
  getNetworkConfig,
  isSupportedChain,
} from '@/lib/web3/networks'

interface WalletModalProps {
  isOpen: boolean
  onClose: () => void
}

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { address, isConnected, chainId, status } = useAccount()
  const { disconnect } = useDisconnect()
  const { connectors, connect, isPending: isConnecting, error: connectError } = useConnect()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const [copied, setCopied] = useState(false)

  // Fetch native balance for connected address on current chain
  const { data: balance, refetch: refetchBalance } = useBalance({
    address,
    chainId,
  })

  const currentNetwork = getNetworkConfig(chainId)
  const isSupported = isSupportedChain(chainId)

  const handleCopy = () => {
    if (!address) return
    navigator.clipboard.writeText(address)
    setCopied(true)
    toast.success('Address copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDisconnect = () => {
    disconnect()
    toast.info('Wallet disconnected')
    onClose()
  }

  const handleSwitch = async (targetChainId: number) => {
    try {
      await switchChain({ chainId: targetChainId })
      toast.success('Switched network successfully')
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'User rejected network switch'
      toast.error('Network switch failed', { description: errorMsg })
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-void/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="holo relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-400/30 bg-night-950 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/40 text-cyan-300">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="display text-base font-bold uppercase tracking-wider text-white">
                Web3 Testnet Wallet
              </h2>
              <p className="text-xs text-ink-muted">
                {isConnected ? 'Active EVM Session' : 'Connect Injected Provider'}
              </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="mt-5 space-y-4">
            {isConnected && address ? (
              <>
                {/* Account card */}
                <div className="rounded-xl border border-white/10 bg-void/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Connected Account
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full border border-gain/30 bg-gain/10 px-2 py-0.5 text-[10px] font-bold text-gain">
                      <span className="h-1.5 w-1.5 rounded-full bg-gain animate-pulse" />
                      {status === 'connected' ? 'Connected' : status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-night-900/80 px-3 py-2">
                    <span className="mono text-xs font-semibold text-white truncate">
                      {address}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="shrink-0 p-1 text-ink-muted hover:text-white transition-colors"
                      title="Copy Address"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-gain" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Balance & Network Row */}
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="rounded-lg border border-white/5 bg-night-900/50 p-2.5">
                      <span className="text-[10px] uppercase tracking-wider text-ink-muted block">
                        Network
                      </span>
                      <span
                        className="font-bold truncate block"
                        style={{ color: currentNetwork?.color || '#ef4444' }}
                      >
                        {currentNetwork?.name || `Chain ID ${chainId}`}
                      </span>
                    </div>

                    <div className="rounded-lg border border-white/5 bg-night-900/50 p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                          Testnet Gas
                        </span>
                        <button
                          type="button"
                          onClick={() => refetchBalance()}
                          className="text-ink-muted hover:text-white"
                          title="Refresh balance"
                        >
                          <RefreshCw className="h-2.5 w-2.5" />
                        </button>
                      </div>
                      <span className="mono font-bold text-white truncate block">
                        {balance
                          ? `${Number(balance.formatted).toFixed(4)} ${balance.symbol}`
                          : '0.0000'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Network Warning if unsupported */}
                {!isSupported && (
                  <div className="flex items-start gap-2 rounded-xl border border-loss/40 bg-loss/10 p-3 text-xs text-loss">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Unsupported Network Detected (Chain {chainId})</p>
                      <p className="text-[11px] text-pink-200 mt-0.5">
                        Please switch to Base Sepolia (Primary) or Arc Testnet (Secondary).
                      </p>
                    </div>
                  </div>
                )}

                {/* Quick Network Switching Controls */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                    Switch Testnet Network
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isSwitching || chainId === BASE_SEPOLIA_CONFIG.chainId}
                      onClick={() => handleSwitch(BASE_SEPOLIA_CONFIG.chainId)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        chainId === BASE_SEPOLIA_CONFIG.chainId
                          ? 'border-cyan-400 bg-cyan-950/40 text-white shadow-glow'
                          : 'border-white/10 bg-void/50 text-ink-2 hover:border-cyan-300/40 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 w-full justify-between">
                        <span className="text-xs font-bold text-white">Base Sepolia</span>
                        {chainId === BASE_SEPOLIA_CONFIG.chainId && (
                          <Check className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                      </div>
                      <span className="text-[10px] text-ink-muted mt-1">Chain 84532 // ETH</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSwitching || chainId === ARC_TESTNET_CONFIG.chainId}
                      onClick={() => handleSwitch(ARC_TESTNET_CONFIG.chainId)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        chainId === ARC_TESTNET_CONFIG.chainId
                          ? 'border-cyan-400 bg-cyan-950/40 text-white shadow-glow'
                          : 'border-white/10 bg-void/50 text-ink-2 hover:border-cyan-300/40 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 w-full justify-between">
                        <span className="text-xs font-bold text-white">Arc Testnet</span>
                        {chainId === ARC_TESTNET_CONFIG.chainId && (
                          <Check className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                      </div>
                      <span className="text-[10px] text-ink-muted mt-1">Chain 5042002 // USDC</span>
                    </button>
                  </div>
                </div>

                {/* Actions: View on Explorer & Disconnect */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <a
                    href={getExplorerAddressUrl(chainId || BASE_SEPOLIA_CONFIG.chainId, address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-cyan-300 hover:text-white transition-colors"
                  >
                    <span>View on Explorer</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="flex items-center gap-1.5 rounded-lg border border-loss/30 bg-loss/10 px-3 py-1.5 text-xs font-semibold text-loss hover:bg-loss/20 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </>
            ) : (
              /* Disconnected State */
              <div className="space-y-4">
                <p className="text-xs text-ink-2 leading-relaxed">
                  Connect your browser wallet (e.g. MetaMask, Rabby, or Coinbase Wallet) to register
                  and verify your investment portfolios on Base Sepolia or Arc Testnet.
                </p>

                {connectError && (
                  <div className="rounded-xl border border-loss/30 bg-loss/10 p-3 text-xs text-loss">
                    <p className="font-bold">Connection Failed</p>
                    <p className="text-[11px] text-pink-200 mt-0.5">{connectError.message}</p>
                  </div>
                )}

                <div className="space-y-2">
                  {connectors.map((connector) => (
                    <button
                      key={connector.id}
                      type="button"
                      disabled={isConnecting}
                      onClick={() => connect({ connector })}
                      className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/[0.04] p-3 text-left transition-all hover:border-cyan-300/50 hover:bg-white/[0.08]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-950/40 text-cyan-300">
                          <Power className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{connector.name}</p>
                          <p className="text-[10px] text-ink-muted">Injected EVM Browser Wallet</p>
                        </div>
                      </div>
                      <span className="mono text-[10px] font-semibold text-cyan-300 uppercase">
                        {isConnecting ? 'Connecting...' : 'Connect'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-white/10 bg-void/60 p-3 text-[11px] text-ink-muted leading-relaxed">
                  <span className="font-semibold text-white">Testnet Security Policy: </span>
                  StockQuest interacts exclusively with Base Sepolia and Arc Testnet. Never use real
                  cryptocurrency or mainnet accounts.
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
