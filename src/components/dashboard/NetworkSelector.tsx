import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Check, ChevronDown, Globe, Info, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useAccount, useSwitchChain } from 'wagmi'
import {
  BASE_SEPOLIA_CONFIG,
  SUPPORTED_NETWORKS,
  type SupportedNetworkConfig,
  getNetworkConfig,
} from '@/lib/web3/networks'
import {
  getStoredSelectedNetworkId,
  setStoredSelectedNetworkId,
} from '@/lib/web3/web3Storage'

interface NetworkSelectorProps {
  onNetworkChange?: (network: SupportedNetworkConfig) => void
}

export function NetworkSelector({ onNetworkChange }: NetworkSelectorProps) {
  const { isConnected, chainId: walletChainId } = useAccount()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const [selectedNetwork, setSelectedNetwork] = useState<SupportedNetworkConfig>(() => {
    const savedId = getStoredSelectedNetworkId()
    return SUPPORTED_NETWORKS.find((n) => n.id === savedId) || BASE_SEPOLIA_CONFIG
  })

  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Sync selected network change to listeners
  useEffect(() => {
    onNetworkChange?.(selectedNetwork)
  }, [selectedNetwork, onNetworkChange])

  // Handle outside click & escape
  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const walletNetwork = getNetworkConfig(walletChainId)
  const isChainMismatch = isConnected && walletChainId !== selectedNetwork.chainId

  const handleSelectNetwork = (net: SupportedNetworkConfig) => {
    setSelectedNetwork(net)
    setStoredSelectedNetworkId(net.id)
    setOpen(false)
    toast.info(`Target Network: ${net.name}`, {
      description: `Active Ledger: Chain ID ${net.chainId} // Native Gas: ${net.nativeCurrency.symbol}`,
    })
  }

  const handleSyncWalletToSelected = async () => {
    try {
      await switchChain({ chainId: selectedNetwork.chainId })
      toast.success(`Wallet switched to ${selectedNetwork.name}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'User rejected switch'
      toast.error('Network switch rejected', { description: msg })
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Selector Trigger Button */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Select target network"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
            isChainMismatch
              ? 'border-amber-400/50 bg-amber-950/30 text-amber-200'
              : 'border-white/10 bg-night-950/80 text-ink hover:border-cyan-300/40 hover:bg-white/[0.04]'
          }`}
        >
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{
              backgroundColor: selectedNetwork.color,
              boxShadow: `0 0 8px ${selectedNetwork.color}`,
            }}
            aria-hidden="true"
          />
          <span className="mono font-semibold tracking-wide text-white">
            {selectedNetwork.name}
          </span>
          <span className="mono text-[10px] text-cyan-300 hidden sm:inline">
            ({selectedNetwork.isPrimary ? 'Primary' : 'Secondary'})
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Quick Sync Button if Wallet Network is Mismatched */}
        {isChainMismatch && (
          <button
            type="button"
            disabled={isSwitching}
            onClick={handleSyncWalletToSelected}
            title={`Wallet is on ${walletNetwork?.name || `Chain ${walletChainId}`}. Click to switch wallet to ${selectedNetwork.name}`}
            className="hidden md:flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/10 px-2 py-2 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${isSwitching ? 'animate-spin' : ''}`} />
            <span>Sync Wallet</span>
          </button>
        )}
      </div>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="holo absolute right-0 top-12 z-50 w-72 sm:w-88 overflow-hidden rounded-xl border border-cyan-400/30 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.8)]"
          >
            {/* Header info banner */}
            <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-white/10 bg-void/70 p-2 text-[10px] text-ink-muted">
              <Info className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span>Dual-Chain Testnet Ledger — Base Sepolia & Arc Testnet</span>
            </div>

            {/* Wallet mismatch warning if present */}
            {isChainMismatch && (
              <div className="mb-2 flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 p-2 text-[11px] text-amber-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                <div>
                  <span className="font-bold">Wallet Network Mismatch</span>
                  <p className="text-[10px] text-amber-100/80 mt-0.5">
                    Your wallet is on {walletNetwork?.name || `Chain ${walletChainId}`}. Portfolio saves
                    require matching selected network.
                  </p>
                  <button
                    type="button"
                    onClick={handleSyncWalletToSelected}
                    className="mt-1.5 flex items-center gap-1 rounded border border-amber-400/50 bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-amber-400/30"
                  >
                    Switch Wallet to {selectedNetwork.name}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              {SUPPORTED_NETWORKS.map((net) => {
                const isSelected = selectedNetwork.id === net.id
                const isWalletOnThis = isConnected && walletChainId === net.chainId

                return (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => handleSelectNetwork(net)}
                    className={`flex w-full items-center justify-between rounded-lg p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border border-cyan-400/40 bg-cyan-950/30 text-white'
                        : 'border border-white/5 hover:bg-white/[0.04] text-ink-2'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-night-900"
                        style={{ color: net.color }}
                      >
                        <Globe className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-white">{net.name}</p>
                          <span className="mono text-[9px] text-ink-muted">
                            Chain {net.chainId}
                          </span>
                          {net.isPrimary && (
                            <span className="rounded bg-cyan-500/20 px-1.5 py-0.2 text-[9px] font-bold text-cyan-300">
                              Primary
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-ink-muted mt-0.5">
                          Native: {net.nativeCurrency.symbol} ({net.nativeCurrency.decimals} dec) // {net.badge}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isWalletOnThis && (
                        <span className="h-1.5 w-1.5 rounded-full bg-gain" title="Wallet connected to this chain" />
                      )}
                      {isSelected && <Check className="h-4 w-4 text-cyan-300" />}
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
