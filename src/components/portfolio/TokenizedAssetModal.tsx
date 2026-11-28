import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Ban, FileText, ShieldAlert, X } from 'lucide-react'
import { verifyTokenizedStock } from '@/lib/web3/tokenizedStockAdapter'

interface TokenizedAssetModalProps {
  isOpen: boolean
  onClose: () => void
  symbol: string
  companyName: string
}

export function TokenizedAssetModal({
  isOpen,
  onClose,
  symbol,
  companyName,
}: TokenizedAssetModalProps) {
  if (!isOpen) return null

  const verification = verifyTokenizedStock(symbol)

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-void/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="holo relative w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/40 bg-night-950 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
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

          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-950/40 text-amber-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="display text-base font-bold uppercase tracking-wider text-white">
                Tokenized Asset Verification
              </h2>
              <p className="text-xs text-ink-muted">
                {companyName} ({symbol}) // Real-World Asset Gate
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="mt-5 space-y-4">
            {/* Mandatory Disclaimer Alert Banner */}
            <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 p-4 text-amber-200 space-y-2">
              <div className="flex items-center gap-2">
                <Ban className="h-5 w-5 text-amber-300 shrink-0" />
                <span className="text-sm font-bold tracking-wide">
                  {verification.statusMessage}
                </span>
              </div>
              <p className="text-xs text-amber-100/80 leading-relaxed pl-7">
                StockQuest maintains strict real-world asset integrity standards. Simulated assets,
                mock balances, and arbitrary unverified ERC-20 tokens are not recognized as real
                securities.
              </p>
            </div>

            {/* Prerequisites Checklist */}
            <div className="rounded-xl border border-white/10 bg-void/60 p-4 space-y-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                Mandatory Prerequisites for RWA Token Support
              </span>
              <ul className="space-y-2 text-xs text-ink-2">
                {verification.requiredPrerequisites.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Regulatory & Simulation Notice */}
            <div className="rounded-xl border border-white/5 bg-night-900/60 p-3 text-[11px] text-ink-muted flex items-start gap-2">
              <FileText className="h-4 w-4 shrink-0 text-violet-300 mt-0.5" />
              <span>
                All portfolio construction in StockQuest uses virtual simulation funds ($100,000
                virtual bankroll). Onchain registration stores cryptographic commitments only.
              </span>
            </div>

            {/* Close button */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/[0.08] transition-colors"
              >
                Acknowledge & Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
