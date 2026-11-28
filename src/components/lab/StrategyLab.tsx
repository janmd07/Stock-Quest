import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { STRATEGY_MISSIONS } from '@/lib/lab/missionsData'
import {
  evaluateCrisisSimulator,
  evaluatePortfolioRescue,
  evaluateRiskDetective,
  evaluateStrategyDecision,
} from '@/lib/lab/evaluationEngine'
import {
  evaluateLabAchievements,
  hasClaimedMissionXP,
  loadCompletedMissions,
  loadLabAchievements,
  markMissionXPClaimed,
  recordMissionCompletion,
} from '@/lib/lab/labStorage'
import type {
  AllocationItem,
  CompletedMissionRecord,
  LabAchievement,
  MissionCategory,
  MissionDifficulty,
  MissionEvaluationResult,
  StrategyMission,
} from '@/lib/lab/types'
import { CrisisSimulatorWorkspace } from './CrisisSimulatorWorkspace'
import { LabAchievementsModal } from './LabAchievementsModal'
import { LabHeader } from './LabHeader'
import { MissionCard } from './MissionCard'
import { MissionResultModal } from './MissionResultModal'
import { PortfolioRescueWorkspace } from './PortfolioRescueWorkspace'
import { RiskDetectiveWorkspace } from './RiskDetectiveWorkspace'
import { StrategyDecisionWorkspace } from './StrategyDecisionWorkspace'

interface StrategyLabProps {
  onReturnToDashboard: () => void
  onAwardXP?: (amount: number) => void
}

export function StrategyLab({ onReturnToDashboard, onAwardXP }: StrategyLabProps) {
  // Persistence states
  const [completedMap, setCompletedMap] = useState<Record<string, CompletedMissionRecord>>(loadCompletedMissions)
  const [achievements, setAchievements] = useState<LabAchievement[]>(loadLabAchievements)

  // Navigation & Filtering
  const [activeMission, setActiveMission] = useState<StrategyMission | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<'all' | MissionCategory>('all')
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | MissionDifficulty>('all')

  // Modals
  const [evaluationResult, setEvaluationResult] = useState<MissionEvaluationResult | null>(null)
  const [isFirstTimeClaim, setIsFirstTimeClaim] = useState(false)
  const [showAchievementsModal, setShowAchievementsModal] = useState(false)

  // Calculations for Lab Header
  const completedCount = useMemo(() => Object.keys(completedMap).length, [completedMap])

  const overallScore = useMemo(() => {
    const list = Object.values(completedMap)
    if (list.length === 0) return 0
    const sum = list.reduce((acc, curr) => acc + curr.score, 0)
    return Math.round(sum / list.length)
  }, [completedMap])

  const totalAvailableXP = useMemo(() => {
    const completedIds = Object.keys(completedMap)
    return STRATEGY_MISSIONS.reduce((sum, m) => {
      const claimed = completedIds.includes(m.id) || hasClaimedMissionXP(m.id)
      return claimed ? sum : sum + m.xpReward
    }, 0)
  }, [completedMap])

  const unlockedAchievementsCount = useMemo(() => {
    return achievements.filter((a) => a.unlocked).length
  }, [achievements])

  // Filtered missions catalog
  const filteredMissions = useMemo(() => {
    return STRATEGY_MISSIONS.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false
      if (difficultyFilter !== 'all' && m.difficulty !== difficultyFilter) return false
      return true
    })
  }, [categoryFilter, difficultyFilter])

  // --- Mission Completion Processor ---
  const handleProcessOutcome = (result: MissionEvaluationResult, mission: StrategyMission) => {
    setEvaluationResult(result)

    if (result.passed) {
      // 1. Record mission completion in localStorage
      const updatedMap = recordMissionCompletion(mission.id, result.finalScore, result.tier as 'S' | 'A' | 'B')
      setCompletedMap({ ...updatedMap })

      // 2. Single-claim XP verification
      const wasFirstClaim = markMissionXPClaimed(mission.id)
      setIsFirstTimeClaim(wasFirstClaim)

      if (wasFirstClaim) {
        if (onAwardXP) {
          onAwardXP(mission.xpReward)
        }
        toast.success(`Mission Conquered: ${mission.title}!`, {
          description: `+${mission.xpReward} XP awarded to DemoStrategist.`,
        })
      } else {
        toast.info(`Mission Replay Completed`, {
          description: `High score updated: ${result.finalScore}/100 (${result.tier}-Rank).`,
        })
      }

      // 3. Evaluate Lab Achievements
      const { achievements: newAchs, newlyUnlocked } = evaluateLabAchievements(updatedMap)
      setAchievements(newAchs)

      if (newlyUnlocked.length > 0) {
        for (const unl of newlyUnlocked) {
          toast.success(`Strategy Honor Unlocked: ${unl.title}!`, {
            description: `${unl.description} (+${unl.xpReward} XP)`,
          })
          if (onAwardXP) {
            onAwardXP(unl.xpReward)
          }
        }
      }
    } else {
      setIsFirstTimeClaim(false)
      toast.error('Mission Incomplete', {
        description: 'Parameters not fully satisfied. Review feedback and retry.',
      })
    }
  }

  // --- Category Evaluation Dispatchers ---
  const handleEvaluateRescue = (allocations: AllocationItem[], cashPct: number) => {
    if (!activeMission) return
    const result = evaluatePortfolioRescue(activeMission, allocations, cashPct)
    handleProcessOutcome(result, activeMission)
  }

  const handleEvaluateDetective = (suspectId: string, actionId: string) => {
    if (!activeMission) return
    const result = evaluateRiskDetective(activeMission, suspectId, actionId)
    handleProcessOutcome(result, activeMission)
  }

  const handleEvaluateCrisis = (optionId: string) => {
    if (!activeMission) return
    const result = evaluateCrisisSimulator(activeMission, optionId)
    handleProcessOutcome(result, activeMission)
  }

  const handleEvaluateDecision = (optionId: string) => {
    if (!activeMission) return
    const result = evaluateStrategyDecision(activeMission, optionId)
    handleProcessOutcome(result, activeMission)
  }

  // Find next mission for the modal's "Next Mission" action
  const nextMission = useMemo(() => {
    if (!activeMission) return null
    const currentIndex = STRATEGY_MISSIONS.findIndex((m) => m.id === activeMission.id)
    if (currentIndex >= 0 && currentIndex < STRATEGY_MISSIONS.length - 1) {
      return STRATEGY_MISSIONS[currentIndex + 1]
    }
    return null
  }, [activeMission])

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Master Command Center Header */}
      <LabHeader
        completedCount={completedCount}
        totalMissions={STRATEGY_MISSIONS.length}
        overallScore={overallScore}
        totalAvailableXP={totalAvailableXP}
        unlockedAchievementsCount={unlockedAchievementsCount}
        onOpenAchievements={() => setShowAchievementsModal(true)}
        onReturnToDashboard={onReturnToDashboard}
      />

      {/* 2. Main Viewport: Workspace vs Catalog */}
      {activeMission ? (
        <motion.div
          key={activeMission.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
        >
          {activeMission.category === 'rescue' && (
            <PortfolioRescueWorkspace
              mission={activeMission}
              onEvaluate={handleEvaluateRescue}
              onCancel={() => setActiveMission(null)}
            />
          )}

          {activeMission.category === 'detective' && (
            <RiskDetectiveWorkspace
              mission={activeMission}
              onEvaluate={handleEvaluateDetective}
              onCancel={() => setActiveMission(null)}
            />
          )}

          {activeMission.category === 'crisis' && (
            <CrisisSimulatorWorkspace
              mission={activeMission}
              onEvaluate={handleEvaluateCrisis}
              onCancel={() => setActiveMission(null)}
            />
          )}

          {activeMission.category === 'decision' && (
            <StrategyDecisionWorkspace
              mission={activeMission}
              onEvaluate={handleEvaluateDecision}
              onCancel={() => setActiveMission(null)}
            />
          )}
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Category Tabs & Difficulty Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  categoryFilter === 'all'
                    ? 'border border-cyan-400/40 bg-cyan-400/20 text-cyan-200 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                    : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                All Missions ({STRATEGY_MISSIONS.length})
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('rescue')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  categoryFilter === 'rescue'
                    ? 'border border-cyan-400/40 bg-cyan-400/20 text-cyan-200 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                    : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                Portfolio Rescue (3)
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('detective')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  categoryFilter === 'detective'
                    ? 'border border-blue-400/40 bg-blue-400/20 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                Risk Detective (3)
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('crisis')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  categoryFilter === 'crisis'
                    ? 'border border-violet-400/40 bg-violet-400/20 text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                    : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                Crisis Simulator (3)
              </button>

              <button
                type="button"
                onClick={() => setCategoryFilter('decision')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                  categoryFilter === 'decision'
                    ? 'border border-amber-400/40 bg-amber-400/20 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                }`}
              >
                Strategy Decisions (3)
              </button>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="mono text-ink-muted uppercase mr-1">Difficulty:</span>
              {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`rounded px-2.5 py-1 mono uppercase text-[11px] transition-colors ${
                    difficultyFilter === diff
                      ? 'bg-white/20 text-white font-bold'
                      : 'bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Missions Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredMissions.map((mission) => {
              const record = completedMap[mission.id]
              return (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  completionRecord={record}
                  onSelectMission={setActiveMission}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* 3. Mission Result Feedback & Celebration Modal */}
      <MissionResultModal
        result={evaluationResult}
        mission={activeMission}
        isFirstTimeClaim={isFirstTimeClaim}
        onClose={() => setEvaluationResult(null)}
        onRetry={() => setEvaluationResult(null)}
        onNextMission={
          nextMission
            ? () => {
                setEvaluationResult(null)
                setActiveMission(nextMission)
              }
            : undefined
        }
      />

      {/* 4. Honors & Achievements Modal */}
      <LabAchievementsModal
        isOpen={showAchievementsModal}
        achievements={achievements}
        onClose={() => setShowAchievementsModal(false)}
      />
    </div>
  )
}
