import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Edit2, FolderOpen, Plus, Trash2, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { SavedPortfolio } from '@/lib/portfolioStorage'

interface SavedPortfoliosModalProps {
  isOpen: boolean
  onClose: () => void
  portfolios: SavedPortfolio[]
  activePortfolioId: string
  onLoadPortfolio: (id: string) => void
  onRenamePortfolio: (id: string, newName: string) => void
  onDeletePortfolio: (id: string) => void
  onCreateNewPortfolio: () => void
}

export function SavedPortfoliosModal({
  isOpen,
  onClose,
  portfolios,
  activePortfolioId,
  onLoadPortfolio,
  onRenamePortfolio,
  onDeletePortfolio,
  onCreateNewPortfolio,
}: SavedPortfoliosModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editNameText, setEditNameText] = useState('')

  if (!isOpen) return null

  const handleStartRename = (p: SavedPortfolio) => {
    setEditingId(p.id)
    setEditNameText(p.name)
  }

  const handleConfirmRename = (id: string) => {
    const trimmed = editNameText.trim()
    if (trimmed) {
      onRenamePortfolio(id, trimmed)
    }
    setEditingId(null)
  }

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
          aria-labelledby="manage-portfolios-title"
          className="holo relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(56,189,248,0.25)]"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 border border-violet-400/30">
              <FolderOpen className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="manage-portfolios-title"
                className="display text-xl font-bold uppercase tracking-wider text-white"
              >
                Saved Portfolios Manager
              </h2>
              <p className="mono text-[10px] text-ink-muted uppercase tracking-wider">
                Local Device Storage // Offline Persistence
              </p>
            </div>
          </div>

          {/* List of Portfolios */}
          <div className="mt-6 space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {portfolios.map((p) => {
              const isActive = p.id === activePortfolioId
              const isEditing = editingId === p.id
              const stockCount = Object.keys(p.allocations || {}).length

              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                    isActive
                      ? 'border-cyan-400/40 bg-cyan-950/25'
                      : 'border-white/10 bg-night-950/60 hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editNameText}
                          onChange={(e) => setEditNameText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleConfirmRename(p.id)}
                          className="rounded border border-cyan-400 bg-void px-2 py-1 text-xs font-bold text-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleConfirmRename(p.id)}
                          className="p-1 text-gain hover:text-white"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="display text-sm font-bold uppercase text-white truncate">
                          {p.name}
                        </span>
                        {isActive && <Badge tone="cyan">Active</Badge>}
                        {p.completed && <Badge tone="violet">Completed</Badge>}
                      </div>
                    )}

                    <div className="mt-1 flex items-center gap-3 text-[10px] mono text-ink-muted">
                      <span>{stockCount} stocks</span>
                      <span>•</span>
                      <span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isActive && (
                      <Button
                        size="md"
                        variant="secondary"
                        onClick={() => {
                          onLoadPortfolio(p.id)
                          onClose()
                        }}
                        className="py-1 min-h-8 text-[11px] px-3"
                      >
                        Load
                      </Button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleStartRename(p)}
                      aria-label="Rename portfolio"
                      className="p-1.5 text-ink-muted hover:text-white rounded"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePortfolio(p.id)}
                      aria-label="Delete portfolio"
                      className="p-1.5 text-ink-muted hover:text-loss rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                onCreateNewPortfolio()
                onClose()
              }}
            >
              <Plus className="h-4 w-4" />
              Create New Portfolio
            </Button>

            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
