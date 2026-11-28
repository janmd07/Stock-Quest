import { useMemo, useState } from 'react'
import { AlertTriangle, Flame, History, Layers, ShieldCheck, Sparkles, TrendingDown } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { CrisisScenario, StrategyMission } from '@/lib/lab/types'

interface CrisisSimulatorWorkspaceProps {
  mission: StrategyMission
  onEvaluate: (selectedOptionId: string) => void
  onCancel: () => void
}

export function CrisisSimulatorWorkspace({
  mission,
  onEvaluate,
  onCancel,
}: CrisisSimulatorWorkspaceProps) {
  const scenario = mission.crisisData as CrisisScenario

  const [selectedOptionId, setSelectedOptionId] = useState<string>('')
  const [hasSimulated, setHasSimulated] = useState<boolean>(false)

  const selectedOption = useMemo(() => {
    return scenario.strategicOptions.find((o) => o.id === selectedOptionId)
  }, [scenario.strategicOptions, selectedOptionId])

  const initialEquities = useMemo(() => {
    return scenario.initialHoldings.reduce((sum, h) => sum + h.value, 0)
  }, [scenario.initialHoldings])

  const initialTotal = initialEquities + scenario.initialCash

  // Calculated preview if player runs simulation
  const simulationPreview = useMemo(() => {
    if (!selectedOption) return null

    // 1. Baseline unhedged hold
    let holdPostEquities = 0
    for (const h of scenario.initialHoldings) {
      const shock = scenario.marketShocks[h.sector] || 0.0
      holdPostEquities += h.value * (1 + shock)
    }
    const holdTotal = holdPostEquities + scenario.initialCash
    const holdPct = Math.round(((holdTotal - initialTotal) / initialTotal) * 1000) / 10

    // 2. Player strategic option
    const cashShift = initialEquities * selectedOption.cashAdjustmentPct
    const postCash = scenario.initialCash + cashShift
    const remainingPool = initialEquities - cashShift

    let playerTotal = 0
    if (selectedOption.rebalanceSector && selectedOption.rebalanceShiftPct) {
      const rebalanceAmt = remainingPool * selectedOption.rebalanceShiftPct
      const otherAmt = remainingPool - rebalanceAmt
      const defShock = scenario.marketShocks[selectedOption.rebalanceSector] || 0.0

      let otherShockWeighted = 0
      for (const h of scenario.initialHoldings) {
        const shock = scenario.marketShocks[h.sector] || 0.0
        otherShockWeighted += (shock * h.value) / initialEquities
      }

      playerTotal = postCash + rebalanceAmt * (1 + defShock) + otherAmt * (1 + otherShockWeighted)
    } else {
      let eqVal = 0
      for (const h of scenario.initialHoldings) {
        const shock = scenario.marketShocks[h.sector] || 0.0
        const shifted = h.value * (1 - selectedOption.cashAdjustmentPct)
        eqVal += shifted * (1 + shock)
      }
      playerTotal = postCash + eqVal
    }

    playerTotal = Math.round(playerTotal)
    const playerPct = Math.round(((playerTotal - initialTotal) / initialTotal) * 1000) / 10
    const preserved = playerTotal - holdTotal

    return {
      holdTotal,
      holdPct,
      playerTotal,
      playerPct,
      preserved,
    }
  }, [selectedOption, scenario, initialEquities, initialTotal])

  const handleRunSimulation = () => {
    if (!selectedOptionId) return
    setHasSimulated(true)
  }

  const handleCommitOutcome = () => {
    if (!selectedOptionId) return
    onEvaluate(selectedOptionId)
  }

  return (
    <div className="space-y-6">
      {/* 1. Crisis Alert Banner */}
      <div className="holo rounded-xl border border-loss/30 bg-gradient-to-r from-loss/10 via-night-950/80 to-void p-5 shadow-[0_0_30px_rgba(239,68,68,0.15)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-loss animate-pulse" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Crisis Alert: {scenario.crisisTitle}
            </h2>
          </div>
          <Badge tone="amber">
            <AlertTriangle className="h-3 w-3 mr-1 inline-block" />
            Systemic Shock Incoming
          </Badge>
        </div>

        <p className="mt-3 text-xs text-ink-2 leading-relaxed sm:text-sm">
          {scenario.crisisDescription}
        </p>

        {/* Historical Analog & Shock Magnitude Grid */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-void/50 p-3">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <History className="h-4 w-4 text-cyan-300" />
            <span>Historical Precedent: <strong className="text-white">{scenario.historicalAnalog}</strong></span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs mono">
            <span className="text-ink-muted uppercase">Sector Shocks:</span>
            {Object.entries(scenario.marketShocks).map(([sec, shock]) => (
              <span
                key={sec}
                className={`rounded px-1.5 py-0.5 font-bold ${
                  shock > 0 ? 'bg-gain/20 text-gain' : shock < 0 ? 'bg-loss/20 text-loss' : 'bg-white/10 text-white'
                }`}
              >
                {sec}: {shock > 0 ? `+${shock * 100}%` : `${shock * 100}%`}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Pre-Crisis Portfolio Profile */}
      <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-cyan-300" />
            <h3 className="display text-base font-bold uppercase text-white">
              Pre-Crisis Portfolio Assets
            </h3>
          </div>
          <span className="mono text-xs text-white">
            Total Capital: <strong className="text-gain">${initialTotal.toLocaleString()}</strong>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {scenario.initialHoldings.map((h) => (
            <div key={h.symbol} className="rounded-lg border border-white/10 bg-night-950/70 p-3 text-center">
              <span className="display text-sm font-bold text-white">{h.symbol}</span>
              <p className="mono text-[10px] text-ink-muted">{h.sector}</p>
              <p className="mono text-xs font-semibold text-cyan-300 mt-1">${h.value.toLocaleString()}</p>
              <span className="mono text-[10px] text-ink-muted">{h.percentage}%</span>
            </div>
          ))}

          <div className="rounded-lg border border-brand/30 bg-brand/5 p-3 text-center">
            <span className="display text-sm font-bold text-white">CASH</span>
            <p className="mono text-[10px] text-gain">Buffer</p>
            <p className="mono text-xs font-semibold text-gain mt-1">${scenario.initialCash.toLocaleString()}</p>
            <span className="mono text-[10px] text-ink-muted">
              {Math.round((scenario.initialCash / initialTotal) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* 3. Strategic Posture Options */}
      <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
        <h3 className="display text-base font-bold uppercase text-white border-b border-white/10 pb-3">
          Select Your Crisis Defense Posture
        </h3>
        <p className="mt-2 text-xs text-ink-muted">
          Choose how to reposition capital before the systemic shock propagates:
        </p>

        <div className="mt-4 space-y-3.5">
          {scenario.strategicOptions.map((opt) => {
            const isSelected = selectedOptionId === opt.id
            return (
              <div
                key={opt.id}
                onClick={() => {
                  setSelectedOptionId(opt.id)
                  setHasSimulated(false) // Reset simulation run if user changes posture
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedOptionId(opt.id)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                    : 'border-white/10 bg-night-950/70 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="display text-sm font-bold text-white">
                      {opt.title}
                    </span>
                    <Badge
                      tone={
                        opt.expectedPreservationRating === 'High'
                          ? 'cyan'
                          : opt.expectedPreservationRating === 'Moderate'
                            ? 'amber'
                            : 'blue'
                      }
                    >
                      Preservation: {opt.expectedPreservationRating}
                    </Badge>
                  </div>

                  <div
                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-cyan-400 bg-cyan-400' : 'border-white/30'
                    }`}
                  >
                    {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-night-950" />}
                  </div>
                </div>

                <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                  {opt.description}
                </p>

                <p className="mt-2 text-[11px] mono text-cyan-300">
                  Strategic Rationale: {opt.rationale}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Stress Test Results Breakdown (When simulated) */}
      {hasSimulated && simulationPreview && (
        <div className="holo rounded-xl border border-cyan-400/30 bg-gradient-to-r from-void via-night-950/90 to-void p-5 shadow-[0_0_30px_rgba(56,189,248,0.2)]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cyan-300" />
              <h3 className="display text-base font-bold uppercase text-white">
                Stress-Test Simulation Outcome
              </h3>
            </div>
            <Badge tone="cyan">Deterministic Model</Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Post-Crisis Portfolio */}
            <div className="rounded-xl border border-white/10 bg-night-950/80 p-4">
              <span className="mono text-[10px] uppercase text-ink-muted">Post-Crisis Value</span>
              <p className="display mt-1 text-2xl font-bold text-white">
                ${simulationPreview.playerTotal.toLocaleString()}
              </p>
              <div className="mt-1 flex items-center gap-1 mono text-xs font-bold text-loss">
                <TrendingDown className="h-3.5 w-3.5" />
                <span>{simulationPreview.playerPct}% Net Drawdown</span>
              </div>
            </div>

            {/* Baseline Hold Comparison */}
            <div className="rounded-xl border border-white/10 bg-night-950/80 p-4">
              <span className="mono text-[10px] uppercase text-ink-muted">Passive Hold Baseline</span>
              <p className="display mt-1 text-2xl font-bold text-ink-muted">
                ${simulationPreview.holdTotal.toLocaleString()}
              </p>
              <div className="mt-1 flex items-center gap-1 mono text-xs text-loss">
                <TrendingDown className="h-3.5 w-3.5" />
                <span>{simulationPreview.holdPct}% Unhedged Drawdown</span>
              </div>
            </div>

            {/* Capital Preserved */}
            <div className="rounded-xl border border-gain/30 bg-gain/5 p-4">
              <span className="mono text-[10px] uppercase text-gain">Capital Preserved</span>
              <p className={`display mt-1 text-2xl font-bold ${simulationPreview.preserved >= 0 ? 'text-gain' : 'text-loss'}`}>
                {simulationPreview.preserved >= 0
                  ? `+$${simulationPreview.preserved.toLocaleString()}`
                  : `-$${Math.abs(simulationPreview.preserved).toLocaleString()}`}
              </p>
              <p className="mono text-[10px] text-ink-muted mt-1">
                Versus unhedged passive hold
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. Action Bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/90 p-4 backdrop-blur-xl shadow-card">
        <Button variant="secondary" size="md" onClick={onCancel} className="text-xs">
          Back to Missions
        </Button>

        <div className="flex items-center gap-3">
          {!hasSimulated ? (
            <Button
              variant="primary"
              size="md"
              className="text-xs"
              onClick={handleRunSimulation}
              disabled={!selectedOptionId}
            >
              <Flame className="h-3.5 w-3.5" />
              Run Stress Test Simulation
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              className="text-xs"
              onClick={handleCommitOutcome}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Commit & Evaluate Outcome
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
