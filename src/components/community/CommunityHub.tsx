import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, Plus, Search, Sparkles, Swords, User, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  joinChallenge,
  leaveChallenge,
  loadCommunityActivityFeed,
  loadCommunityChallenges,
  loadUserParticipations,
} from '@/lib/community/communityStorage'
import type {
  ChallengeCategory,
  ChallengeDifficulty,
  ChallengeParticipation,
  CommunityActivityItem,
  CommunityChallenge,
} from '@/lib/community/types'
import { ChallengeDetailsModal } from './ChallengeDetailsModal'
import { CreateChallengeModal } from './CreateChallengeModal'

interface CommunityHubProps {
  onReturnToDashboard: () => void
  onLaunchGameplayModule: (tabId: string, challenge?: CommunityChallenge) => void
  onAwardXP?: (amount: number) => void
}

export function CommunityHub({
  onReturnToDashboard,
  onLaunchGameplayModule,
}: CommunityHubProps) {
  // State
  const [challenges, setChallenges] = useState<CommunityChallenge[]>(loadCommunityChallenges)
  const [participations, setParticipations] = useState<Record<string, ChallengeParticipation>>(loadUserParticipations)
  const [activityFeed, setActivityFeed] = useState<CommunityActivityItem[]>(loadCommunityActivityFeed)

  // Navigation & Filtering
  const [activeTab, setActiveTab] = useState<'explore' | 'my_participations' | 'activity'>('explore')
  const [selectedCategory, setSelectedCategory] = useState<'all' | ChallengeCategory>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | ChallengeDifficulty>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'reward' | 'bankroll'>('popular')

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedChallengeDetails, setSelectedChallengeDetails] = useState<CommunityChallenge | null>(null)

  // Derived Stats
  const activeParticipationsCount = useMemo(() => {
    return Object.values(participations).filter((p) => p.status === 'ACTIVE').length
  }, [participations])

  const completedCount = useMemo(() => {
    return Object.values(participations).filter((p) => p.status === 'COMPLETED').length
  }, [participations])

  const totalCommunityXPPool = useMemo(() => {
    return challenges.reduce((sum, c) => sum + c.xpReward, 0)
  }, [challenges])

  // Filtered and Sorted Challenges
  const filteredChallenges = useMemo(() => {
    const list = challenges.filter((c) => {
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false
      if (selectedDifficulty !== 'all' && c.difficulty !== selectedDifficulty) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchTitle = c.title.toLowerCase().includes(q)
        const matchDesc = c.description.toLowerCase().includes(q)
        const matchCreator = c.creator.name.toLowerCase().includes(q)
        if (!matchTitle && !matchDesc && !matchCreator) return false
      }
      return true
    })

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'popular') return b.participantsCount - a.participantsCount
      if (sortBy === 'newest') return b.createdAt - a.createdAt
      if (sortBy === 'reward') return b.xpReward - a.xpReward
      if (sortBy === 'bankroll') return b.startingBankroll - a.startingBankroll
      return 0
    })

    return list
  }, [challenges, selectedCategory, selectedDifficulty, searchQuery, sortBy])

  // Handlers
  const handleJoin = (challenge: CommunityChallenge) => {
    const res = joinChallenge(challenge)
    if (res.success && res.participation) {
      setParticipations((prev) => ({ ...prev, [challenge.id]: res.participation! }))
      setChallenges(loadCommunityChallenges())
      setActivityFeed(loadCommunityActivityFeed())
      toast.success(`Enrolled in "${challenge.title}"!`, {
        description: `Isolated starting bankroll of $${challenge.startingBankroll.toLocaleString()} assigned.`,
      })
    } else {
      toast.error('Enrollment Failed', {
        description: res.error || 'Could not join challenge.',
      })
    }
  }

  const handleLeave = (challengeId: string) => {
    const ok = leaveChallenge(challengeId)
    if (ok) {
      setParticipations(loadUserParticipations())
      toast.info('Participation Abandoned', {
        description: 'Session exited and returned to pool.',
      })
    }
  }

  const handleLaunchGameplay = (challenge: CommunityChallenge) => {
    if (challenge.category === 'trading') {
      onLaunchGameplayModule('trading-arena', challenge)
    } else if (challenge.category === 'portfolio') {
      onLaunchGameplayModule('portfolio-builder', challenge)
    } else if (challenge.category === 'strategy') {
      onLaunchGameplayModule('strategy-lab', challenge)
    } else {
      onLaunchGameplayModule('dashboard')
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Community Hub Hero Banner */}
      <div className="holo relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/80 to-void p-5 sm:p-6 shadow-[0_0_40px_rgba(56,189,248,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReturnToDashboard}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
            >
              <span>Dashboard</span>
            </button>
            <span className="mono text-xs text-white/30">/</span>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-300" />
              <span className="display text-sm font-bold uppercase tracking-wider text-white">
                Community Challenges Hub
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="amber">Competitive Playbooks</Badge>
            <Badge tone="cyan">Isolated Bankrolls</Badge>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h1 className="display text-2xl font-bold uppercase text-white sm:text-3xl">
              Competitive Strategy Community
            </h1>
            <p className="mt-2 text-xs text-ink-2 leading-relaxed sm:text-sm">
              Discover and conquer tactical stock strategy scenarios published by the StockQuest
              community. Create your own custom financial gauntlets with specific drawdown constraints,
              track participant leaderboards, and climb the global ranks.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                className="text-xs"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus className="h-4 w-4" />
                <span>Create Challenge</span>
              </Button>
            </div>
          </div>

          {/* Quick HUD Metrics */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">Challenges</span>
              <p className="display mt-1 text-xl font-bold text-white">
                {challenges.length}
              </p>
              <span className="mono text-[10px] text-cyan-300">Playable</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">Active</span>
              <p className="display mt-1 text-xl font-bold text-cyan-300">
                {activeParticipationsCount}
              </p>
              <span className="mono text-[10px] text-cyan-300">Enrolled</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">Completed</span>
              <p className="display mt-1 text-xl font-bold text-gain">
                {completedCount}
              </p>
              <span className="mono text-[10px] text-gain">Conquered</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">XP Pool</span>
              <p className="display mt-1 text-xl font-bold text-amber-300">
                +{totalCommunityXPPool.toLocaleString()}
              </p>
              <span className="mono text-[10px] text-ink-muted">Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Hub Navigation Tabs */}
      <div className="flex border-b border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === 'explore'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-ink-muted hover:text-white'
          }`}
        >
          <Swords className="h-4 w-4" />
          <span>Explore Challenges ({filteredChallenges.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('my_participations')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === 'my_participations'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-ink-muted hover:text-white'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>My Participations ({Object.keys(participations).length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === 'activity'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-ink-muted hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Activity Feed</span>
        </button>
      </div>

      {/* 3. Tab Contents */}

      {/* TAB A: EXPLORE CHALLENGES */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          {/* Filter, Search & Sort Bar */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between rounded-xl border border-white/10 bg-night-950/70 p-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
              <input
                type="text"
                placeholder="Search challenges by title, description, or creator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-void py-2 pl-9 pr-4 text-xs text-white placeholder-ink-muted focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'trading', 'portfolio', 'strategy'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-2.5 py-1.5 mono text-[11px] uppercase transition-colors ${
                    selectedCategory === cat
                      ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-200'
                      : 'bg-white/5 border border-transparent text-ink-muted hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'All Types' : cat}
                </button>
              ))}
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="mono text-ink-muted uppercase">Difficulty:</span>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value as 'all' | ChallengeDifficulty)}
                className="rounded-lg border border-white/10 bg-void px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex items-center gap-2 text-xs">
              <span className="mono text-ink-muted uppercase">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'reward' | 'bankroll')}
                className="rounded-lg border border-white/10 bg-void px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">Newest First</option>
                <option value="reward">Highest XP Reward</option>
                <option value="bankroll">Largest Bankroll</option>
              </select>
            </div>
          </div>

          {/* Challenges Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredChallenges.map((chal) => {
              const part = participations[chal.id]
              const isEnrolled = part && part.status === 'ACTIVE'
              const isDone = part && part.status === 'COMPLETED'

              return (
                <div
                  key={chal.id}
                  className={`group relative flex flex-col justify-between rounded-xl border p-5 transition-all duration-300 ${
                    isDone
                      ? 'border-gain/40 bg-gradient-to-b from-gain/5 via-night-950/70 to-night-950/90'
                      : isEnrolled
                        ? 'border-cyan-400/50 bg-gradient-to-b from-cyan-950/20 via-night-950/70 to-night-950/90 shadow-[0_0_20px_rgba(56,189,248,0.15)]'
                        : 'border-white/10 bg-night-950/70 hover:border-cyan-300/40 hover:shadow-[0_0_25px_rgba(56,189,248,0.15)] hover:-translate-y-1'
                  }`}
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge tone={chal.category === 'trading' ? 'violet' : chal.category === 'portfolio' ? 'cyan' : 'blue'}>
                          {chal.category}
                        </Badge>
                        <Badge
                          tone={
                            chal.difficulty === 'Beginner'
                              ? 'cyan'
                              : chal.difficulty === 'Intermediate'
                                ? 'blue'
                                : 'violet'
                          }
                        >
                          {chal.difficulty}
                        </Badge>
                      </div>

                      <span className="mono flex items-center gap-1 text-xs font-bold text-gain">
                        <Sparkles className="h-3 w-3 text-cyan-300" />
                        +{chal.xpReward} XP
                      </span>
                    </div>

                    {/* Title & Creator */}
                    <h3 className="display mt-4 text-lg font-bold uppercase text-white group-hover:text-cyan-200 transition-colors">
                      {chal.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] mono text-ink-muted">
                      <User className="h-3 w-3 text-cyan-300" />
                      <span>By {chal.creator.name}</span>
                      <span>•</span>
                      <span>{chal.participantsCount} Enrolled</span>
                    </div>

                    {/* Summary Description */}
                    <p className="mt-3 text-xs text-ink-2 leading-relaxed line-clamp-3">
                      {chal.description}
                    </p>

                    {/* Target specs */}
                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-white/5 bg-void/50 p-2.5 text-[11px] mono text-ink-muted">
                      <div>Bankroll: <strong className="text-white">${chal.startingBankroll.toLocaleString()}</strong></div>
                      <div>Duration: <strong className="text-white">{chal.durationMinutes} Min</strong></div>
                      <div>Target: <strong className="text-gain">+{chal.targetProfitPercent}%</strong></div>
                      <div>Max Drawdown: <strong className="text-loss">{chal.maxDrawdownPercent}%</strong></div>
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="mt-6 border-t border-white/5 pt-4">
                    {isDone ? (
                      <Button
                        variant="secondary"
                        size="md"
                        className="w-full justify-between text-xs"
                        onClick={() => setSelectedChallengeDetails(chal)}
                      >
                        <span className="flex items-center gap-1 text-gain font-bold">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Conquered
                        </span>
                        <span>View Details</span>
                      </Button>
                    ) : isEnrolled ? (
                      <Button
                        variant="primary"
                        size="md"
                        className="w-full justify-between text-xs"
                        onClick={() => handleLaunchGameplay(chal)}
                      >
                        <span className="flex items-center gap-1.5">
                          <Swords className="h-3.5 w-3.5" />
                          Resume Gameplay
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="md"
                        className="w-full justify-between text-xs"
                        onClick={() => setSelectedChallengeDetails(chal)}
                      >
                        <span>Inspect & Join</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB B: MY PARTICIPATIONS */}
      {activeTab === 'my_participations' && (
        <div className="space-y-4">
          {Object.keys(participations).length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-night-950/50 p-8 text-center">
              <Users className="mx-auto h-8 w-8 text-ink-muted" />
              <h3 className="display mt-3 text-base font-bold uppercase text-white">
                No Challenge Participations Yet
              </h3>
              <p className="mt-1 text-xs text-ink-muted">
                Explore the challenge catalog above and enroll in your first competitive round.
              </p>
              <Button
                variant="primary"
                size="md"
                className="mt-4 text-xs"
                onClick={() => setActiveTab('explore')}
              >
                Browse Challenges
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-night-950/70 p-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-ink-muted mono text-[10px] uppercase">
                    <th className="pb-3">Challenge</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Bankroll</th>
                    <th className="pb-3 text-right">Return %</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 mono">
                  {Object.entries(participations).map(([id, part]) => {
                    const challenge = challenges.find((c) => c.id === id)
                    if (!challenge) return null

                    return (
                      <tr key={id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 font-bold text-white">
                          {challenge.title}
                        </td>
                        <td className="py-3">
                          <Badge tone="cyan">{challenge.category}</Badge>
                        </td>
                        <td className="py-3">
                          <Badge
                            tone={
                              part.status === 'COMPLETED'
                                ? 'cyan'
                                : part.status === 'ACTIVE'
                                  ? 'blue'
                                  : 'amber'
                            }
                          >
                            {part.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-right text-white">
                          ${challenge.startingBankroll.toLocaleString()}
                        </td>
                        <td
                          className={`py-3 text-right font-bold ${
                            part.returnPct >= 0 ? 'text-gain' : 'text-loss'
                          }`}
                        >
                          {part.returnPct >= 0 ? `+${part.returnPct}%` : `${part.returnPct}%`}
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            variant="secondary"
                            size="md"
                            className="text-xs min-h-8 px-3"
                            onClick={() => setSelectedChallengeDetails(challenge)}
                          >
                            Details
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB C: COMMUNITY ACTIVITY FEED */}
      {activeTab === 'activity' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-white/10 bg-night-950/70 p-5 shadow-card">
            <h3 className="display text-base font-bold uppercase text-white border-b border-white/10 pb-3">
              Verified Local Activity Feed
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Live chronological record of challenges published, rounds completed, and honors unlocked.
            </p>

            <div className="mt-5 space-y-3">
              {activityFeed.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-lg border border-white/5 bg-void/50 p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="display text-sm font-bold text-white">
                        {item.title}
                      </span>
                      {item.isUser && <Badge tone="cyan">You</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-ink-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    {item.xpGained && (
                      <span className="mono text-xs font-bold text-gain">
                        +{item.xpGained} XP
                      </span>
                    )}
                    <p className="mono text-[10px] text-ink-muted mt-0.5">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Challenge Creator Wizard Modal */}
      <CreateChallengeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onChallengeCreated={(newC) => {
          setChallenges((prev) => [newC, ...prev])
          setActivityFeed(loadCommunityActivityFeed())
        }}
      />

      {/* Challenge Details Modal */}
      <ChallengeDetailsModal
        challenge={selectedChallengeDetails}
        participation={selectedChallengeDetails ? participations[selectedChallengeDetails.id] : undefined}
        isOpen={Boolean(selectedChallengeDetails)}
        onClose={() => setSelectedChallengeDetails(null)}
        onJoin={handleJoin}
        onLeave={handleLeave}
        onLaunchGameplay={handleLaunchGameplay}
      />
    </div>
  )
}
