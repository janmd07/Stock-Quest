import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, RefreshCw, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface ResetConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirmReset: () => void
}

export function ResetConfirmModal({
  isOpen,
  onClose,
  onConfirmReset,
}: ResetConfirmModalProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-void/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          className="holo relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-loss/40 p-6 shadow-[0_0_60px_rgba(251,113,133,0.25)]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-loss/20 text-loss border border-loss/30">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="display text-lg font-bold uppercase text-white">
                Reset Trading Simulation?
              </h3>
              <p className="mono text-[10px] text-ink-muted">Action cannot be undone</p>
            </div>
          </div>

          <p className="mt-4 text-xs text-ink-2 leading-relaxed">
            This will reset your free-play virtual cash balance to <strong>$100,000.00</strong>, close all current open positions, and clear local trade records.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onConfirmReset()
                onClose()
              }}
              className="bg-loss text-white hover:bg-loss/90"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Confirm Reset</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
