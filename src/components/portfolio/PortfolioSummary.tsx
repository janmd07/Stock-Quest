import { useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Edit2,
  FolderOpen,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { PortfolioAnalyticsResult, PortfolioValidationResult } from '@/lib/portfolioMath'
import {
  comparePortfolioHashes,
  computePortfolioConfigHash,
} from '@/lib/web3/portfolioHash'
import {
  getOnchainReceipt,
  getStoredSelectedNetworkId,
} from '@/lib/web3/web3Storage'
import { BASE_SEPOLIA_CONFIG, ARC_TESTNET_CONFIG } from '@/lib/web3/networks'
import { isRegistryDeployed } from '@/lib/web3/contracts'
import { SaveOnchainModal } from './SaveOnchainModal'
import { TokenizedAssetModal } from './TokenizedAssetModal'

interface PortfolioSummaryProps {
  portfolioId?: string
  portfolioName: string
  allocations: Record<string, number>
  onRename: (newName: string) => void
  validation: PortfolioValidationResult
  analytics: PortfolioAnalyticsResult
  onSave: () => void
  onOpenManageModal: () => void
  onNewPortfolio: () => void
  onAutoBalance: () => void
  onComplete: () => void
}

export function PortfolioSummary({
  portfolioId = 'default',
  portfolioName,
  allocations,
  onRename,
  validation,
  analytics: _analytics,
  onSave,
  onOpenManageModal,
  onNewPortfolio,
  onAutoBalance,
  onComplete,
}: PortfolioSummaryProps) {
  const [isEditingName, setIsEditingName] = useState(false)
  const [tempName, setTempName] = useState(portfolioName)
  const [isSaveOnchainModalOpen, setIsSaveOnchainModalOpen] = useState(false)
  const [isTokenizedModalOpen, setIsTokenizedModalOpen] = useState(false)

  // Re-render trigger when onchain save succeeds
  const [, setOnchainUpdateSeq] = useState(0)

  // Derive active testnet and onchain receipt directly during render
  const activeChainId = useMemo(() => {
    const savedId = getStoredSelectedNetworkId()
    return savedId === 'arc-testnet' ? ARC_TESTNET_CONFIG.chainId : BASE_SEPOLIA_CONFIG.chainId
  }, [])

  const isDeployed = isRegistryDeployed(activeChainId)
  const rawReceipt = getOnchainReceipt(activeChainId, portfolioId)
  // FIX 1 (C-1): Only genuine confirmed onchain receipts can be treated as onchain
  const receipt = isDeployed && rawReceipt?.isGenuineOnchain === true ? rawReceipt : undefined

  // Compute canonical hash of current allocations
  const localHashResult = useMemo(() => {
    return computePortfolioConfigHash(allocations, 100000)
  }, [allocations])

  // Compare local hash against onchain receipt
  const verification = useMemo(() => {
    return comparePortfolioHashes(
      localHashResult.configHash,
      receipt?.configHash,
      receipt?.version,
      receipt ? Date.parse(receipt.registeredAt) / 1000 : null
    )
  }, [localHashResult, receipt])

  const handleSaveName = () => {
    const trimmed = tempName.trim()
    if (trimmed) {
      onRename(trimmed)
    } else {
      setTempName(portfolioName)
    }
    setIsEditingName(false)
  }

  return (
    <>
      <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
        {/* Top Header: Portfolio Name, Verification Badge & Management Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
          {/* Editable Name & Verification Pill */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  className="rounded-lg border border-cyan-400 bg-void px-3 py-1 text-sm font-bold text-white focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="rounded-lg p-1.5 text-gain hover:bg-gain/10"
                  aria-label="Confirm portfolio name"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h2 className="display text-lg font-bold uppercase tracking-wider text-white sm:text-xl">
                  {portfolioName}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setTempName(portfolioName)
                    setIsEditingName(true)
                  }}
                  className="opacity-70 group-hover:opacity-100 text-cyan-300 hover:text-white p-1"
                  aria-label="Rename portfolio"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Cryptographic Verification Status Badge */}
            {!isDeployed ? (
              <span
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted"
                title="Smart contract is awaiting testnet deployment. Runs in simulation mode."
              >
                Simulated Strategy (Registry Undeployed)
              </span>
            ) : receipt && verification.status === 'Verified' ? (
              <span
                className="flex items-center gap-1.5 rounded-full border border-gain/40 bg-gain/10 px-2.5 py-0.5 text-[10px] font-bold text-gain"
                title={verification.details}
              >
                <CheckCircle2 className="h-3 w-3" />
                <span>Verified Onchain (v{verification.version})</span>
              </span>
            ) : receipt && verification.status === 'Mismatch' ? (
              <button
                type="button"
                onClick={() => setIsSaveOnchainModalOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-400/25"
                title="Local strategy differs from onchain record. Click to re-commit."
              >
                <AlertTriangle className="h-3 w-3" />
                <span>Hash Mismatch // Re-save Onchain</span>
              </button>
            ) : (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                Simulated Strategy (Offchain)
              </span>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Auto-Balance */}
            <button
              type="button"
              onClick={onAutoBalance}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:border-cyan-300/60 hover:text-white transition-colors"
              title="Evenly balance allocations across selected assets"
            >
              <Wand2 className="h-3.5 w-3.5 text-cyan-300" />
              <span>Auto-Balance</span>
            </button>

            {/* Save Locally */}
            <button
              type="button"
              onClick={onSave}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:border-cyan-300/60 hover:text-white transition-colors"
            >
              <Save className="h-3.5 w-3.5 text-brand-soft" />
              <span>Save</span>
            </button>

            {/* Save Onchain (Phase 7 Integration) */}
            <button
              type="button"
              onClick={() => setIsSaveOnchainModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-950/40 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 hover:border-cyan-400 hover:bg-cyan-950/70 hover:text-white transition-all shadow-[0_0_12px_rgba(6,182,212,0.15)]"
              title="Record canonical cryptographic hash on Base Sepolia or Arc Testnet"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              <span>Save Onchain</span>
            </button>

            {/* Tokenized Stock Verification Gate */}
            <button
              type="button"
              onClick={() => setIsTokenizedModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-950/30 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200 hover:border-amber-400 hover:text-white transition-colors"
              title="Verify tokenized stock status (Strictly Gated)"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
              <span>RWA Gate</span>
            </button>

            {/* Manage Saved */}
            <button
              type="button"
              onClick={onOpenManageModal}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:border-cyan-300/60 hover:text-white transition-colors"
            >
              <FolderOpen className="h-3.5 w-3.5 text-violet-300" />
              <span>Manage</span>
            </button>

            {/* New */}
            <button
              type="button"
              onClick={onNewPortfolio}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:border-cyan-300/60 hover:text-white transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Validation Status Summary */}
        <div className="mt-4 space-y-2">
          {/* Errors list if any */}
          {validation.errors.length > 0 && (
            <div className="rounded-lg border border-loss/40 bg-loss/10 p-3 text-xs text-loss space-y-1">
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Validation Errors ({validation.errors.length})</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] pl-2 text-pink-200">
                {validation.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings list if any */}
          {validation.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5 text-xs text-amber-200 space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>Strategy Advisories ({validation.warnings.length})</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[10px] pl-2 text-amber-100/90">
                {validation.warnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Valid State Confirmation */}
          {validation.isValid && validation.errors.length === 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-gain/30 bg-gain/10 p-2.5 text-xs text-gain">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                <strong>Portfolio Construction Valid:</strong> Ready for submission. Respects the 25% single-stock ceiling and 100% budget cap.
              </span>
            </div>
          )}
        </div>

        {/* Complete Portfolio Big Action */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 pt-4">
          <div className="text-xs text-ink-muted">
            <span>Awards </span>
            <strong className="text-gain">+350 XP</strong>
            <span> to DemoStrategist upon completion</span>
          </div>

          <Button
            size="lg"
            onClick={onComplete}
            disabled={!validation.canComplete}
            className="w-full sm:w-auto shadow-glow font-bold tracking-wider"
          >
            <Sparkles className="h-4 w-4" />
            <span>Complete Portfolio</span>
          </Button>
        </div>
      </div>

      {/* Save Onchain Modal */}
      <SaveOnchainModal
        isOpen={isSaveOnchainModalOpen}
        onClose={() => setIsSaveOnchainModalOpen(false)}
        portfolioId={portfolioId}
        portfolioName={portfolioName}
        allocations={allocations}
        onSuccess={() => setOnchainUpdateSeq((s) => s + 1)}
      />

      {/* Strictly Gated Tokenized Asset Modal */}
      <TokenizedAssetModal
        isOpen={isTokenizedModalOpen}
        onClose={() => setIsTokenizedModalOpen(false)}
        symbol="AAPL"
        companyName="Apple Inc."
      />
    </>
  )
}
