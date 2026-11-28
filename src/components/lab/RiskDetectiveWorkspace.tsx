import { useState } from 'react'
import { FileSearch, HelpCircle, Search, Sparkles, Target, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { RiskDetectiveScenario, StrategyMission } from '@/lib/lab/types'

interface RiskDetectiveWorkspaceProps {
  mission: StrategyMission
  onEvaluate: (selectedSuspectId: string, selectedActionId: string) => void
  onCancel: () => void
}

export function RiskDetectiveWorkspace({
  mission,
  onEvaluate,
  onCancel,
}: RiskDetectiveWorkspaceProps) {
  const scenario = mission.detectiveData as RiskDetectiveScenario

  const [selectedSuspectId, setSelectedSuspectId] = useState<string>('')
  const [selectedActionId, setSelectedActionId] = useState<string>('')

  const canSubmit = Boolean(selectedSuspectId && selectedActionId)

  const handleSubmit = () => {
    if (!canSubmit) return
    onEvaluate(selectedSuspectId, selectedActionId)
  }

  return (
    <div className="space-y-6">
      {/* 1. Forensic Case Briefing */}
      <div className="holo rounded-xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/70 to-void p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-cyan-300" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Forensic Case: {mission.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="cyan">{mission.difficulty}</Badge>
            <span className="mono text-xs font-bold text-gain">+{mission.xpReward} XP Reward</span>
          </div>
        </div>

        <p className="mt-3 text-xs text-ink-2 leading-relaxed sm:text-sm">
          {scenario.portfolioDescription}
        </p>
      </div>

      {/* 2. Holdings Audit Table & Quantitative Risk Metrics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Holdings Audit Table (7 cols) */}
        <div className="lg:col-span-7">
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-cyan-300" />
                <h3 className="display text-base font-bold uppercase text-white">
                  Audited Portfolio Holdings
                </h3>
              </div>
              <span className="mono text-xs text-ink-muted">
                {scenario.portfolioHoldings.length} Positions Audited
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-ink-muted mono text-[10px] uppercase">
                    <th className="pb-2.5">Asset</th>
                    <th className="pb-2.5">Sector</th>
                    <th className="pb-2.5 text-right">Value</th>
                    <th className="pb-2.5 text-right">Weight</th>
                    <th className="pb-2.5 text-right">Risk Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 mono">
                  {scenario.portfolioHoldings.map((h) => (
                    <tr key={h.symbol} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-2.5 font-bold text-white">
                        {h.symbol}
                      </td>
                      <td className="py-2.5 text-ink-2">
                        {h.sector}
                      </td>
                      <td className="py-2.5 text-right text-white">
                        ${h.value.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right font-bold text-cyan-300">
                        {h.percentage}%
                      </td>
                      <td className="py-2.5 text-right">
                        <Badge
                          tone={
                            h.risk === 'High' ? 'amber' : h.risk === 'Medium' ? 'blue' : 'cyan'
                          }
                        >
                          {h.risk}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Quantitative Risk Radar (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <h4 className="display text-sm font-bold uppercase text-white border-b border-white/10 pb-2">
              Forensic Risk Diagnostics
            </h4>

            <div className="mt-4 space-y-3 mono text-xs">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-ink-muted">Annualized Volatility:</span>
                <span className="font-bold text-amber-300">{scenario.metrics.volatility}</span>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-ink-muted">Portfolio Beta:</span>
                <span className="font-bold text-white">{scenario.metrics.beta}</span>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-ink-muted">Top Holding Weight:</span>
                <span className="font-bold text-loss">{scenario.metrics.topHoldingConcentration}%</span>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-ink-muted">Top Sector Weight:</span>
                <span className="font-bold text-loss">{scenario.metrics.topSectorConcentration}%</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Liquid Cash Ratio:</span>
                <span className="font-bold text-cyan-300">{scenario.metrics.cashRatioPct}%</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-night-950/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <HelpCircle className="h-4 w-4" />
              Detective Tip:
            </div>
            <p className="mt-1.5 text-xs text-ink-2 leading-relaxed">
              True risk is often disguised by the number of logos in a portfolio. Examine asset
              correlation and single-point failure vectors rather than raw ticker counts.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Forensic Decision Phase */}
      <div className="space-y-6">
        {/* Step 1: Diagnose Primary Risk */}
        <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Target className="h-4 w-4 text-brand-soft" />
            <h3 className="display text-base font-bold uppercase text-white">
              Step 1: Diagnose the Primary Vulnerability
            </h3>
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            Inspect the evidence above and select the structural defect threatening this portfolio:
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {scenario.suspects.map((suspect) => {
              const isSelected = selectedSuspectId === suspect.id
              return (
                <div
                  key={suspect.id}
                  onClick={() => setSelectedSuspectId(suspect.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedSuspectId(suspect.id)}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                      : 'border-white/10 bg-night-950/70 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="display text-sm font-bold text-white">
                      {suspect.label}
                    </span>
                    <div
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-cyan-400 bg-cyan-400' : 'border-white/30'
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-night-950" />}
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                    {suspect.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Step 2: Prescribe Corrective Action */}
        <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Zap className="h-4 w-4 text-violet-400" />
            <h3 className="display text-base font-bold uppercase text-white">
              Step 2: Prescribe the Optimal Corrective Strategic Rebalance
            </h3>
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            Select the playbook that best neutralizes the diagnosed risk without creating new distortions:
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {scenario.correctiveActions.map((action) => {
              const isSelected = selectedActionId === action.id
              return (
                <div
                  key={action.id}
                  onClick={() => setSelectedActionId(action.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedActionId(action.id)}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-violet-400 bg-violet-400/10 shadow-[0_0_20px_rgba(139,92,246,0.2)]'
                      : 'border-white/10 bg-night-950/70 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="display text-sm font-bold text-white">
                      {action.title}
                    </span>
                    <div
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-violet-400 bg-violet-400' : 'border-white/30'
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-night-950" />}
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                    {action.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 4. Action Bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/90 p-4 backdrop-blur-xl shadow-card">
        <Button variant="secondary" size="md" onClick={onCancel} className="text-xs">
          Back to Missions
        </Button>

        <Button
          variant="primary"
          size="md"
          className="text-xs"
          onClick={handleSubmit}
          disabled={!canSubmit}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Submit Forensic Diagnosis & Prescription
        </Button>
      </div>
    </div>
  )
}
