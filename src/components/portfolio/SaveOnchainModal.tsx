import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAccount, usePublicClient, useSwitchChain, useWriteContract } from 'wagmi'
import {
  BASE_SEPOLIA_CONFIG,
  ARC_TESTNET_CONFIG,
  getExplorerTxUrl,
  getNetworkConfig,
  type SupportedNetworkConfig,
} from '@/lib/web3/networks'
import {
  STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
  getRegistryAddress,
  isRegistryDeployed,
} from '@/lib/web3/contracts'
import { getBaseBuilderDataSuffix } from '@/lib/web3/attribution'
import {
  computePortfolioConfigHash,
} from '@/lib/web3/portfolioHash'
import {
  appendTxLog,
  getStoredSelectedNetworkId,
  saveOnchainReceipt,
  type OnchainRegistrationReceipt,
} from '@/lib/web3/web3Storage'

interface SaveOnchainModalProps {
  isOpen: boolean
  onClose: () => void
  portfolioId: string
  portfolioName: string
  allocations: Record<string, number>
  budget?: number
  onSuccess?: (receipt: OnchainRegistrationReceipt) => void
}

function createTxId(): string {
  return `tx_${Date.now()}`
}

export const MANDATORY_UNDEPLOYED_MESSAGE =
  'Live Onchain Registration Unavailable — StockQuestPortfolioRegistry is not yet deployed on this network.'

export function SaveOnchainModal({
  isOpen,
  onClose,
  portfolioId,
  portfolioName,
  allocations,
  budget = 100000,
  onSuccess,
}: SaveOnchainModalProps) {
  const { address, isConnected, chainId: walletChainId } = useAccount()
  const { switchChain, isPending: isSwitching } = useSwitchChain()
  const publicClient = usePublicClient()
  const { writeContractAsync } = useWriteContract()

  // Selected target network
  const [targetNetwork, setTargetNetwork] = useState<SupportedNetworkConfig>(() => {
    const savedId = getStoredSelectedNetworkId()
    return savedId === 'arc-testnet' ? ARC_TESTNET_CONFIG : BASE_SEPOLIA_CONFIG
  })

  // State
  const [copiedHash, setCopiedHash] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [confirmedReceipt, setConfirmedReceipt] = useState<OnchainRegistrationReceipt | null>(null)
  const [isExistingOnchain, setIsExistingOnchain] = useState(false)
  const [existingVersion, setExistingVersion] = useState<number | null>(null)

  // Compute canonical hash
  const hashResult = useMemo(
    () => computePortfolioConfigHash(allocations, budget),
    [allocations, budget]
  )

  const isWalletOnTarget = isConnected && walletChainId === targetNetwork.chainId
  const registryAddress = getRegistryAddress(targetNetwork.chainId)
  const hasLiveRegistry = isRegistryDeployed(targetNetwork.chainId)

  // Inspect whether this portfolio ID is already registered onchain for the connected wallet
  useEffect(() => {
    let cancelled = false
    async function checkExistence() {
      if (!isOpen || !address || !hasLiveRegistry || !registryAddress || !publicClient) {
        setIsExistingOnchain(false)
        setExistingVersion(null)
        return
      }
      try {
        const exists = (await publicClient.readContract({
          address: registryAddress,
          abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
          functionName: 'hasPortfolio',
          args: [address, portfolioId],
        })) as boolean

        if (cancelled) return
        setIsExistingOnchain(exists)

        if (exists) {
          const record = (await publicClient.readContract({
            address: registryAddress,
            abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
            functionName: 'getPortfolio',
            args: [address, portfolioId],
          })) as { configHash: `0x${string}`; version: bigint }
          if (!cancelled) {
            setExistingVersion(Number(record.version))
          }
        } else {
          setExistingVersion(null)
        }
      } catch {
        if (!cancelled) {
          setIsExistingOnchain(false)
          setExistingVersion(null)
        }
      }
    }

    checkExistence()
    return () => {
      cancelled = true
    }
  }, [isOpen, address, hasLiveRegistry, registryAddress, targetNetwork.chainId, portfolioId, publicClient])

  const handleCopyHash = () => {
    navigator.clipboard.writeText(hashResult.configHash)
    setCopiedHash(true)
    toast.success('Keccak-256 hash copied')
    setTimeout(() => setCopiedHash(false), 2000)
  }

  const handleSwitchNetwork = async () => {
    try {
      await switchChain({ chainId: targetNetwork.chainId })
      toast.success(`Wallet switched to ${targetNetwork.name}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'User rejected switch'
      toast.error('Network switch rejected', { description: msg })
    }
  }

  const handleSubmitOnchain = async () => {
    if (!address) {
      toast.error('Please connect your Web3 wallet first')
      return
    }
    if (!isWalletOnTarget) {
      toast.error(`Please switch your wallet to ${targetNetwork.name}`)
      return
    }

    // FIX 1 (C-1): If registry contract is not deployed, disallow registration
    if (!hasLiveRegistry || !registryAddress) {
      setSubmissionError(MANDATORY_UNDEPLOYED_MESSAGE)
      toast.error(MANDATORY_UNDEPLOYED_MESSAGE)
      return
    }

    if (!publicClient) {
      setSubmissionError('RPC provider client is not available.')
      toast.error('RPC provider client not available')
      return
    }

    setIsSubmitting(true)
    setSubmissionError(null)

    try {
      // 0. Verify whether portfolio already exists onchain for this owner
      let alreadyExists = false
      try {
        alreadyExists = (await publicClient.readContract({
          address: registryAddress,
          abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
          functionName: 'hasPortfolio',
          args: [address, portfolioId],
        })) as boolean
      } catch (checkErr) {
        console.warn('Could not read hasPortfolio onchain, using local state:', checkErr)
        alreadyExists = isExistingOnchain
      }

      // If updating, prevent redundant identical hash submissions
      if (alreadyExists) {
        try {
          const currentRecord = (await publicClient.readContract({
            address: registryAddress,
            abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
            functionName: 'getPortfolio',
            args: [address, portfolioId],
          })) as { configHash: `0x${string}` }

          if (currentRecord.configHash.toLowerCase() === hashResult.configHash.toLowerCase()) {
            throw new Error(
              'Identical configuration hash: this portfolio allocation is already committed onchain with the exact same commitment. Modify allocations to commit an update.'
            )
          }
        } catch (hashErr) {
          if (hashErr instanceof Error && hashErr.message.includes('Identical configuration hash')) {
            throw hashErr
          }
        }
      }

      const isUpdate = alreadyExists
      const actionType: 'register' | 'update' = isUpdate ? 'update' : 'register'

      // 1. Send transaction to wallet for explicit user approval (routes to updatePortfolio or registerPortfolio)
      // Attach Base Builder Code ERC-8021 dataSuffix on Base chains (8453 / 84532); omit on Arc Testnet (5042002)
      toast.info(
        isUpdate
          ? 'Sending update transaction to wallet for approval...'
          : 'Sending registration transaction to wallet for approval...'
      )
      const dataSuffix = getBaseBuilderDataSuffix(targetNetwork.chainId)
      const txHash = await writeContractAsync({
        address: registryAddress,
        abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
        functionName: isUpdate ? 'updatePortfolio' : 'registerPortfolio',
        args: [portfolioId, hashResult.configHash],
        ...(dataSuffix ? { dataSuffix } : {}),
      })

      toast.info('Transaction submitted! Awaiting onchain confirmation...')

      // 2. Wait for receipt confirmation and check receipt status
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash })
      if (!receipt || receipt.status !== 'success') {
        throw new Error(
          `Transaction was reverted on ${targetNetwork.name}. Please verify transaction parameters and testnet gas.`
        )
      }

      // 3. Read back portfolio state directly from deployed smart contract
      toast.info('Verifying onchain state commitment...')
      const onchainRecord = (await publicClient.readContract({
        address: registryAddress,
        abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
        functionName: 'getPortfolio',
        args: [address, portfolioId],
      })) as {
        portfolioId: string
        owner: `0x${string}`
        configHash: `0x${string}`
        version: bigint
        createdAt: bigint
        updatedAt: bigint
        active: boolean
      }

      // 4. Strict verification of onchain record
      if (onchainRecord.configHash.toLowerCase() !== hashResult.configHash.toLowerCase()) {
        throw new Error(
          `Onchain hash mismatch: onchain stored ${onchainRecord.configHash} does not match canonical local ${hashResult.configHash}`
        )
      }

      if (onchainRecord.owner.toLowerCase() !== address.toLowerCase()) {
        throw new Error(
          `Onchain owner mismatch: record belongs to ${onchainRecord.owner}, connected wallet is ${address}`
        )
      }

      if (!onchainRecord.active) {
        throw new Error('Onchain record verification failed: portfolio is marked inactive.')
      }

      const confirmedVersion = Number(onchainRecord.version)
      const blockNumber = Number(receipt.blockNumber)
      const registeredTimestamp = new Date(Number(onchainRecord.updatedAt) * 1000).toISOString()

      const record: OnchainRegistrationReceipt = {
        portfolioId,
        chainId: targetNetwork.chainId,
        networkName: targetNetwork.name,
        owner: address,
        configHash: onchainRecord.configHash,
        txHash,
        version: confirmedVersion,
        registeredAt: registeredTimestamp,
        blockNumber,
        explorerUrl: getExplorerTxUrl(targetNetwork.chainId, txHash),
        isGenuineOnchain: true,
      }

      saveOnchainReceipt(record)
      appendTxLog({
        id: createTxId(),
        chainId: targetNetwork.chainId,
        networkName: targetNetwork.name,
        type: actionType,
        portfolioId,
        txHash,
        timestamp: registeredTimestamp,
        status: 'confirmed',
        explorerUrl: record.explorerUrl,
      })

      setConfirmedReceipt(record)
      setIsExistingOnchain(true)
      setExistingVersion(confirmedVersion)
      onSuccess?.(record)
      toast.success(
        isUpdate
          ? `Portfolio updated onchain successfully! (v${confirmedVersion})`
          : 'Portfolio registered onchain successfully! (v1)'
      )
    } catch (err: unknown) {
      console.error('Onchain transaction error:', err)
      const errorMsg =
        err instanceof Error ? err.message : 'Transaction failed or was rejected by user'
      setSubmissionError(errorMsg)
      toast.error('Transaction failed', { description: errorMsg })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-void/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="holo relative w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 bg-night-950 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/40 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="display text-base font-bold uppercase tracking-wider text-white">
                Save Portfolio Onchain
              </h2>
              <p className="text-xs text-ink-muted">
                Cryptographic Integrity Ledger // {portfolioName} {isExistingOnchain ? `(Update v${existingVersion ? existingVersion + 1 : '2'})` : '(New Registration v1)'}
              </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="mt-5 space-y-4">
            {confirmedReceipt ? (
              /* Success / Confirmed View */
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-xl border border-gain/30 bg-gain/10 p-4 text-gain">
                  <CheckCircle2 className="h-6 w-6 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold">
                      {confirmedReceipt.version > 1 ? 'Portfolio Updated Onchain!' : 'Portfolio Registered Onchain!'}
                    </h3>
                    <p className="text-xs text-emerald-200/90 mt-0.5">
                      Your strategy configuration is cryptographically committed to the{' '}
                      {confirmedReceipt.networkName} ledger (version {confirmedReceipt.version}).
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-void/60 p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-ink-muted">Network:</span>
                    <span className="font-semibold text-white">
                      {confirmedReceipt.networkName} (Chain {confirmedReceipt.chainId})
                    </span>
                  </div>

                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-ink-muted">Version:</span>
                    <span className="mono font-bold text-cyan-300">
                      v{confirmedReceipt.version}
                    </span>
                  </div>

                  <div className="space-y-1 border-b border-white/5 pb-2">
                    <span className="text-ink-muted block text-[10px] uppercase tracking-wider">
                      Canonical Keccak-256 Hash:
                    </span>
                    <span className="mono text-[11px] text-white block break-all bg-night-900 p-2 rounded border border-white/5">
                      {confirmedReceipt.configHash}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-ink-muted block text-[10px] uppercase tracking-wider">
                      Transaction Hash:
                    </span>
                    <div className="flex items-center justify-between gap-2 bg-night-900 p-2 rounded border border-white/5">
                      <span className="mono text-[11px] text-white truncate">
                        {confirmedReceipt.txHash}
                      </span>
                      <a
                        href={confirmedReceipt.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-white shrink-0"
                      >
                        <span>Explorer</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-cyan-400 bg-cyan-500/20 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-cyan-500/30 transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* Review & Submit View */
              <>
                {/* 1. Target Network Selection */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                    1. Target Blockchain Network
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setTargetNetwork(BASE_SEPOLIA_CONFIG)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        targetNetwork.id === BASE_SEPOLIA_CONFIG.id
                          ? 'border-cyan-400 bg-cyan-950/40 text-white shadow-glow'
                          : 'border-white/10 bg-void/50 text-ink-2 hover:border-cyan-300/40'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-bold text-white">Base Sepolia</span>
                        {targetNetwork.id === BASE_SEPOLIA_CONFIG.id && (
                          <Check className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                      </div>
                      <span className="text-[10px] text-ink-muted mt-1">
                        Chain 84532 // Primary Testnet
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setTargetNetwork(ARC_TESTNET_CONFIG)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        targetNetwork.id === ARC_TESTNET_CONFIG.id
                          ? 'border-cyan-400 bg-cyan-950/40 text-white shadow-glow'
                          : 'border-white/10 bg-void/50 text-ink-2 hover:border-cyan-300/40'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-bold text-white">Arc Testnet</span>
                        {targetNetwork.id === ARC_TESTNET_CONFIG.id && (
                          <Check className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                      </div>
                      <span className="text-[10px] text-ink-muted mt-1">
                        Chain 5042002 // USDC Gas
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. Wallet & Network Verification Banner */}
                {!isConnected ? (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 shrink-0 text-amber-300" />
                      <span>Wallet not connected. Connect to register onchain.</span>
                    </div>
                  </div>
                ) : !isWalletOnTarget ? (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                      <span>
                        Wallet is on {getNetworkConfig(walletChainId)?.name || `Chain ${walletChainId}`}.
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isSwitching}
                      onClick={handleSwitchNetwork}
                      className="rounded border border-amber-400/40 bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-400/30"
                    >
                      {isSwitching ? 'Switching...' : `Switch to ${targetNetwork.name}`}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-gain/30 bg-gain/10 p-2.5 text-xs text-gain flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Wallet connected & verified on {targetNetwork.name} (Chain {targetNetwork.chainId})
                    </span>
                  </div>
                )}

                {/* 3. Canonical Portfolio Preview */}
                <div className="rounded-xl border border-white/10 bg-void/60 p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      2. Canonical Cryptographic Commitment
                    </span>
                    <span className="mono text-[10px] text-cyan-300">
                      {hashResult.assetCount} Assets // {hashResult.totalAllocationPercentage}%
                    </span>
                  </div>

                  {/* Hash box */}
                  <div className="rounded-lg border border-white/10 bg-night-900/90 p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                        Keccak-256 Configuration Hash:
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyHash}
                        className="flex items-center gap-1 text-[10px] text-cyan-300 hover:text-white"
                      >
                        {copiedHash ? (
                          <Check className="h-3 w-3 text-gain" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="mono text-[11px] text-cyan-200 break-all select-all">
                      {hashResult.configHash}
                    </p>
                  </div>

                  {/* Canonical JSON representation */}
                  <div className="rounded-lg border border-white/5 bg-night-950/70 p-2 text-[10px] font-mono text-ink-muted max-h-24 overflow-y-auto">
                    <code>{hashResult.canonicalJson}</code>
                  </div>
                </div>

                {/* FIX 1 (C-1): Registry deployment status note / Undeployed Banner */}
                {hasLiveRegistry ? (
                  <div className="rounded-xl border border-white/10 bg-void/40 p-3 text-[11px] text-ink-muted flex items-start gap-2">
                    <Globe className="h-4 w-4 shrink-0 text-cyan-300 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white">Registry Status: </span>
                      <span className="text-gain font-semibold">
                        Live Contract Deployed ({registryAddress?.slice(0, 8)}...{registryAddress?.slice(-6)})
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        {MANDATORY_UNDEPLOYED_MESSAGE}
                      </p>
                      <p className="text-[11px] text-amber-100/80 mt-1">
                        Deploy the contract to {targetNetwork.name} using{' '}
                        <code className="text-cyan-300">
                          npm run deploy:{targetNetwork.id === 'base-sepolia' ? 'base-sepolia' : 'arc-testnet'}
                        </code>{' '}
                        before registering onchain.
                      </p>
                    </div>
                  </div>
                )}

                {/* Error Banner */}
                {submissionError && (
                  <div className="rounded-xl border border-loss/40 bg-loss/10 p-3 text-xs text-loss flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-loss mt-0.5" />
                    <div>
                      <p className="font-bold">Registration Halted</p>
                      <p className="text-[11px] text-pink-200 mt-0.5">{submissionError}</p>
                    </div>
                  </div>
                )}

                {/* Submit Action */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-1 text-[11px] text-ink-muted">
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                    <span>Est. Gas: ~0.0002 {targetNetwork.nativeCurrency.symbol} (Testnet)</span>
                  </div>

                  <button
                    type="button"
                    disabled={isSubmitting || !isConnected || !isWalletOnTarget || !hasLiveRegistry}
                    onClick={handleSubmitOnchain}
                    className="flex items-center gap-2 rounded-xl border border-cyan-400 bg-cyan-500/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-glow hover:bg-cyan-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Confirming Onchain...</span>
                      </>
                    ) : !hasLiveRegistry ? (
                      <>
                        <ShieldAlert className="h-4 w-4 text-amber-300" />
                        <span>Registration Unavailable</span>
                      </>
                    ) : isExistingOnchain ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-cyan-300" />
                        <span>Sign & Update Onchain (v{existingVersion ? existingVersion + 1 : '2'})</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4 text-cyan-300" />
                        <span>Sign & Register Onchain (v1)</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
