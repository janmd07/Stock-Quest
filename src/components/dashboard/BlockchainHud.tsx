import { useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Flame,
  Globe,
  Layers,
  Power,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAccount, useBalance, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import {
  BASE_SEPOLIA_CONFIG,
  ARC_TESTNET_CONFIG,
  getExplorerAddressUrl,
  getNetworkConfig,
  type SupportedNetworkConfig,
} from '@/lib/web3/networks'
import {
  getRegistryAddress,
  isRegistryDeployed,
} from '@/lib/web3/contracts'
import {
  getStoredSelectedNetworkId,
  loadOnchainReceipts,
  loadTxLogs,
  setStoredSelectedNetworkId,
} from '@/lib/web3/web3Storage'
import { WalletModal } from '@/components/web3/WalletModal'

export function BlockchainHud() {
  const { address, isConnected, chainId: walletChainId } = useAccount()
  const { disconnect } = useDisconnect()
  const { connectors, connect, isPending: isConnecting } = useConnect()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)
  const [selectedNetwork, setSelectedNetwork] = useState<SupportedNetworkConfig>(() => {
    const savedId = getStoredSelectedNetworkId()
    return savedId === 'arc-testnet' ? ARC_TESTNET_CONFIG : BASE_SEPOLIA_CONFIG
  })

  // Balance
  const { data: balance, refetch: refetchBalance } = useBalance({
    address,
    chainId: walletChainId,
  })

  const registryAddress = getRegistryAddress(selectedNetwork.chainId)
  const isDeployed = isRegistryDeployed(selectedNetwork.chainId)

  const walletNetwork = getNetworkConfig(walletChainId)
  const isChainMismatch = isConnected && walletChainId !== selectedNetwork.chainId

  // Genuine onchain storage only
  const receipts = useMemo(() => {
    if (!isDeployed) return []
    return loadOnchainReceipts(selectedNetwork.chainId).filter((r) => r.isGenuineOnchain === true)
  }, [selectedNetwork.chainId, isDeployed])

  const txLogs = useMemo(() => {
    if (!isDeployed) return []
    return loadTxLogs(selectedNetwork.chainId).filter(
      (tx) => tx.status === 'confirmed' && !tx.txHash.includes('simulated')
    )
  }, [selectedNetwork.chainId, isDeployed])

  const handleSelectNetwork = (net: SupportedNetworkConfig) => {
    setSelectedNetwork(net)
    setStoredSelectedNetworkId(net.id)
    toast.info(`Switched ledger view to ${net.name}`)
  }

  const handleSwitchWalletNetwork = async () => {
    try {
      await switchChain({ chainId: selectedNetwork.chainId })
      toast.success(`Switched wallet to ${selectedNetwork.name}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'User rejected switch'
      toast.error('Switch failed', { description: msg })
    }
  }

  return (
    <>
      <div className="holo rounded-xl border border-white/10 p-5 shadow-card space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/40 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="display text-base font-bold uppercase tracking-wider text-white">
                  Dual-Chain Ledger HUD
                </h3>
                <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  Phase 7 Testnet
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Immutable cryptographic verification for virtual investment portfolios
              </p>
            </div>
          </div>

          {/* Network Switcher Tabs */}
          <div className="flex items-center rounded-xl border border-white/10 bg-night-950 p-1">
            <button
              type="button"
              onClick={() => handleSelectNetwork(BASE_SEPOLIA_CONFIG)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedNetwork.id === BASE_SEPOLIA_CONFIG.id
                  ? 'border border-cyan-400/40 bg-cyan-950/50 text-white shadow-glow'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#0052FF]" />
              <span>Base Sepolia</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectNetwork(ARC_TESTNET_CONFIG)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedNetwork.id === ARC_TESTNET_CONFIG.id
                  ? 'border border-cyan-400/40 bg-cyan-950/50 text-white shadow-glow'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#2F6BFF]" />
              <span>Arc Testnet</span>
            </button>
          </div>
        </div>

        {/* Network & Wallet Status Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Target Chain Status */}
          <div className="rounded-xl border border-white/5 bg-night-900/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                Active Ledger
              </span>
              <Globe className="h-3.5 w-3.5 text-cyan-300" />
            </div>
            <p className="text-sm font-bold text-white">{selectedNetwork.name}</p>
            <p className="mono text-[11px] text-ink-muted">
              Chain ID: {selectedNetwork.chainId} ({selectedNetwork.hexChainId})
            </p>
          </div>

          {/* 2. Registry Contract Status */}
          <div className="rounded-xl border border-white/5 bg-night-900/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                Registry Contract
              </span>
              {isDeployed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-gain" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 text-amber-300" />
              )}
            </div>
            <p className="text-sm font-bold text-white">
              {isDeployed ? 'Deployed & Active' : 'Ready to Deploy'}
            </p>
            <p className="mono text-[11px] text-ink-muted truncate">
              {registryAddress || 'Script: npm run deploy:' + (selectedNetwork.id === 'base-sepolia' ? 'base-sepolia' : 'arc-testnet')}
            </p>
          </div>

          {/* 3. Wallet Connection */}
          <div className="rounded-xl border border-white/5 bg-night-900/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                Connected Wallet
              </span>
              <Wallet className="h-3.5 w-3.5 text-cyan-300" />
            </div>
            {isConnected && address ? (
              <>
                <p className="mono text-xs font-bold text-white truncate">{address}</p>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[10px] text-ink-muted">
                    {walletNetwork?.name || `Chain ${walletChainId}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsWalletModalOpen(true)}
                    className="text-[10px] text-cyan-300 hover:text-white"
                  >
                    Manage
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-ink-muted">Disconnected</p>
                <button
                  type="button"
                  onClick={() => setIsWalletModalOpen(true)}
                  className="text-[10px] text-cyan-300 hover:text-white font-semibold"
                >
                  Connect Wallet &rarr;
                </button>
              </>
            )}
          </div>

          {/* 4. Native Gas Balance */}
          <div className="rounded-xl border border-white/5 bg-night-900/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                Testnet Gas Balance
              </span>
              <div className="flex items-center gap-1">
                {isConnected && (
                  <button
                    type="button"
                    onClick={() => refetchBalance()}
                    className="text-ink-muted hover:text-white"
                    title="Refresh"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                )}
                <Flame className="h-3.5 w-3.5 text-amber-400" />
              </div>
            </div>
            <p className="mono text-sm font-bold text-white truncate">
              {isConnected && balance
                ? `${Number(balance.formatted).toFixed(4)} ${balance.symbol}`
                : `0.0000 ${selectedNetwork.nativeCurrency.symbol}`}
            </p>
            <p className="text-[10px] text-ink-muted">
              {selectedNetwork.name} native gas token
            </p>
          </div>
        </div>

        {/* Chain Mismatch Alert Banner */}
        {isChainMismatch && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="font-bold">Wallet Network Mismatch</p>
                <p className="text-[11px] text-amber-100/80">
                  Your wallet is connected to {walletNetwork?.name || `Chain ID ${walletChainId}`}, but
                  the active StockQuest view is {selectedNetwork.name}.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isSwitching}
              onClick={handleSwitchWalletNetwork}
              className="rounded-lg border border-amber-400/40 bg-amber-400/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-400/30 shrink-0"
            >
              {isSwitching ? 'Switching...' : `Switch Wallet to ${selectedNetwork.name}`}
            </button>
          </div>
        )}

        {/* Registered Portfolios & Transactions Tabs/Tables */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 pt-1">
          {/* Registered Portfolios on this Chain */}
          <div className="rounded-xl border border-white/5 bg-void/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-300" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Registered Portfolios ({receipts.length})
                </h4>
              </div>
              <span className="mono text-[10px] text-ink-muted">
                Ledger: {selectedNetwork.name}
              </span>
            </div>

            {receipts.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {receipts.map((r) => (
                  <div
                    key={r.portfolioId}
                    className="rounded-lg border border-white/5 bg-night-900/80 p-2.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white truncate">{r.portfolioId}</span>
                      <span className="flex items-center gap-1 rounded bg-gain/10 px-2 py-0.5 text-[10px] font-bold text-gain">
                        <CheckCircle2 className="h-3 w-3" />
                        v{r.version}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] text-ink-muted block uppercase">Commitment:</span>
                      <p className="mono text-[10px] text-cyan-200 truncate">{r.configHash}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px] text-ink-muted">
                      <span>{new Date(r.registeredAt).toLocaleDateString()}</span>
                      <a
                        href={r.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-cyan-300 hover:text-white"
                      >
                        <span>View Tx</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-white/10 p-6 text-center text-xs text-ink-muted space-y-1">
                {!isDeployed ? (
                  <>
                    <p className="font-semibold text-amber-300">Registry Awaiting Deployment</p>
                    <p className="text-[11px] text-ink-2">
                      Run <code className="text-cyan-300">npm run deploy:{selectedNetwork.id === 'base-sepolia' ? 'base-sepolia' : 'arc-testnet'}</code> to activate genuine onchain registrations on {selectedNetwork.name}.
                    </p>
                  </>
                ) : (
                  <>
                    <p>No portfolios registered on {selectedNetwork.name} yet.</p>
                    <p className="text-[11px] text-ink-2">
                      Open Portfolio Builder and click "Save Onchain" to commit your first strategy.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Recent Transaction Log */}
          <div className="rounded-xl border border-white/5 bg-void/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-violet-300" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Recent Onchain Activity ({txLogs.length})
                </h4>
              </div>
              <span className="mono text-[10px] text-ink-muted">Real Testnet Tx Log</span>
            </div>

            {txLogs.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {txLogs.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-night-900/80 p-2.5 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white capitalize">{tx.type}</span>
                        <span className="mono text-[10px] text-ink-muted">
                          // {tx.portfolioId}
                        </span>
                      </div>
                      <span className="mono text-[10px] text-cyan-300 truncate block max-w-[180px] sm:max-w-[220px]">
                        {tx.txHash}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-gain/10 px-2 py-0.5 text-[10px] font-bold text-gain">
                        {tx.status}
                      </span>
                      <a
                        href={tx.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-ink-muted hover:text-white"
                        title="View on Explorer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-white/10 p-6 text-center text-xs text-ink-muted space-y-1">
                {!isDeployed ? (
                  <>
                    <p className="font-semibold text-amber-300">No Onchain Activity</p>
                    <p className="text-[11px] text-ink-2">
                      Deploy the smart contract to start recording immutable testnet transactions.
                    </p>
                  </>
                ) : (
                  <>
                    <p>No recent transactions recorded on this testnet.</p>
                    <p className="text-[11px] text-ink-2">
                      All confirmed onchain operations and receipts will appear here.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Quick Connect & Disclaimer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          <div className="text-[11px] text-ink-muted">
            <span className="font-semibold text-white">Testnet Security Policy: </span>
            StockQuest operates solely on Base Sepolia and Arc Testnet. Never send real funds.
          </div>

          <div className="flex items-center gap-2">
            {isConnected ? (
              <button
                type="button"
                onClick={() => disconnect()}
                className="rounded-lg border border-loss/30 bg-loss/10 px-3 py-1.5 text-xs font-semibold text-loss hover:bg-loss/20 transition-colors"
              >
                Disconnect
              </button>
            ) : (
              <button
                type="button"
                disabled={isConnecting}
                onClick={() => {
                  const injected = connectors.find((c) => c.id === 'injected') || connectors[0]
                  if (injected) connect({ connector: injected })
                  else setIsWalletModalOpen(true)
                }}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow hover:bg-cyan-500/30 transition-colors"
              >
                <Power className="h-3.5 w-3.5 text-cyan-300" />
                <span>Connect Wallet</span>
              </button>
            )}

            {address && (
              <a
                href={getExplorerAddressUrl(selectedNetwork.chainId, address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-ink-muted hover:text-white transition-colors"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
      />
    </>
  )
}
