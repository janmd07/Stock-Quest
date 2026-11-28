import { useMemo, useState } from 'react'
import { Edit3, Layers, Save, Sparkles, Swords, Trophy, User } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { loadUserProfile, saveUserProfile } from '@/lib/community/communityStorage'
import type { UserProfileData } from '@/lib/community/types'
import { calculateTotalPlayerXP } from '@/lib/rewards/rewardEngine'

const AVATAR_OPTIONS = [
  { id: 'avatar-1', label: 'Cyber Strategist', bg: 'from-cyan-500 to-blue-600' },
  { id: 'avatar-2', label: 'Quantum Trader', bg: 'from-violet-500 to-indigo-600' },
  { id: 'avatar-3', label: 'Macro Sentinel', bg: 'from-amber-500 to-orange-600' },
  { id: 'avatar-4', label: 'Defensive Arbiter', bg: 'from-emerald-500 to-teal-600' },
  { id: 'avatar-5', label: 'Apex Compounder', bg: 'from-rose-500 to-pink-600' },
  { id: 'avatar-6', label: 'Silicon Valkyrie', bg: 'from-sky-400 to-cyan-600' },
]

interface UserProfileViewProps {
  onReturnToDashboard: () => void
  onNavigateToTab: (tabId: string) => void
}

export function UserProfileView({ onReturnToDashboard, onNavigateToTab }: UserProfileViewProps) {
  const [profile, setProfile] = useState<UserProfileData>(loadUserProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [editDisplayName, setEditDisplayName] = useState(profile.displayName)
  const [editBio, setEditBio] = useState(profile.bio)
  const [editAvatarId, setEditAvatarId] = useState(profile.avatarId)

  const xpStats = useMemo(() => calculateTotalPlayerXP(), [])

  // Lifetime Real Local Metrics
  const lifetimeStats = useMemo(() => {
    let portfoliosCount = 0
    let tradesCount = 0
    let realizedPnl = 0
    let strategyMissionsCount = 0
    let communityWins = 0

    if (typeof window !== 'undefined') {
      try {
        const pRaw = localStorage.getItem('stockquest_saved_portfolios_v1')
        portfoliosCount = pRaw ? JSON.parse(pRaw).length : 0

        const tRaw = localStorage.getItem('stockquest_arena_trades_v1')
        tradesCount = tRaw ? JSON.parse(tRaw).length : 0

        const aRaw = localStorage.getItem('stockquest_arena_account_v1')
        if (aRaw) {
          const acct = JSON.parse(aRaw)
          realizedPnl = acct?.realizedPnl || 0
        }

        const lRaw = localStorage.getItem('stockquest_lab_missions_v1')
        strategyMissionsCount = lRaw ? Object.keys(JSON.parse(lRaw)).length : 0

        const cRaw = localStorage.getItem('stockquest_community_claimed_xp_v1')
        communityWins = cRaw ? JSON.parse(cRaw).length : 0
      } catch {
        // Ignore
      }
    }

    return {
      portfoliosCount,
      tradesCount,
      realizedPnl,
      strategyMissionsCount,
      communityWins,
    }
  }, [])

  const currentAvatar = AVATAR_OPTIONS.find((a) => a.id === (isEditing ? editAvatarId : profile.avatarId)) || AVATAR_OPTIONS[0]

  const handleSaveProfile = () => {
    const updated = saveUserProfile({
      displayName: editDisplayName.trim() || profile.username,
      bio: editBio.trim() || profile.bio,
      avatarId: editAvatarId,
    })
    setProfile(updated)
    setIsEditing(false)
    toast.success('Player Profile Updated', {
      description: 'Custom identity and bio saved locally.',
    })
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Profile Top Banner */}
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
              <User className="h-4 w-4 text-cyan-300" />
              <span className="display text-sm font-bold uppercase tracking-wider text-white">
                Player Profile & Identity
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="cyan">Local Profile</Badge>
            <Badge tone="violet">Level {xpStats.level} Strategist</Badge>
          </div>
        </div>

        {/* Profile Card Main */}
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Avatar */}
            <div
              className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${currentAvatar.bg} text-white shadow-[0_0_30px_rgba(56,189,248,0.3)] ring-2 ring-white/20`}
            >
              <User className="h-10 w-10" />
            </div>

            <div>
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    maxLength={32}
                    className="rounded border border-cyan-400/50 bg-void px-3 py-1 text-base font-bold text-white focus:outline-none"
                    placeholder="Enter display name..."
                  />
                  <p className="mono text-[10px] text-ink-muted">@{profile.username}</p>
                </div>
              ) : (
                <div>
                  <h1 className="display text-2xl font-bold uppercase text-white sm:text-3xl">
                    {profile.displayName}
                  </h1>
                  <p className="mono text-xs text-cyan-300">
                    @{profile.username} // {profile.title}
                  </p>
                </div>
              )}

              {isEditing ? (
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  maxLength={180}
                  rows={2}
                  className="mt-2 w-full rounded border border-white/20 bg-void p-2 text-xs text-white focus:outline-none"
                  placeholder="Enter strategic bio..."
                />
              ) : (
                <p className="mt-2 text-xs text-ink-2 max-w-xl leading-relaxed">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {/* Edit / Save Actions */}
          <div className="flex items-center gap-3">
            {isEditing ? (
              <>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => setIsEditing(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSaveProfile}
                  className="text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setEditDisplayName(profile.displayName)
                  setEditBio(profile.bio)
                  setEditAvatarId(profile.avatarId)
                  setIsEditing(true)
                }}
                className="text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>

        {/* Avatar Picker when in edit mode */}
        {isEditing && (
          <div className="mt-5 border-t border-white/10 pt-4">
            <span className="mono text-[10px] uppercase tracking-wider text-ink-muted">
              Choose Tactical Identity Avatar:
            </span>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setEditAvatarId(av.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-all ${
                    editAvatarId === av.id
                      ? 'border-cyan-400 bg-cyan-400/20 text-white ring-1 ring-cyan-400'
                      : 'border-white/10 bg-white/5 text-ink-muted hover:text-white'
                  }`}
                >
                  <div className={`h-4 w-4 rounded-full bg-gradient-to-tr ${av.bg}`} />
                  <span>{av.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Lifetime Operational Statistics */}
      <div>
        <h2 className="display text-base font-bold uppercase tracking-wider text-white mb-4">
          Lifetime Tactical Statistics
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {/* Portfolio Builder */}
          <div
            onClick={() => onNavigateToTab('portfolio-builder')}
            className="cursor-pointer group rounded-xl border border-white/10 bg-night-950/70 p-4 hover:border-cyan-300/40 transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase">Portfolio Builder</span>
              <Layers className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="display mt-2 text-2xl font-bold text-white">
              {lifetimeStats.portfoliosCount}
            </p>
            <p className="mono text-[10px] text-cyan-300 mt-1">Portfolios Saved</p>
          </div>

          {/* Trading Arena */}
          <div
            onClick={() => onNavigateToTab('trading-arena')}
            className="cursor-pointer group rounded-xl border border-white/10 bg-night-950/70 p-4 hover:border-violet-300/40 transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase">Trading Arena</span>
              <Swords className="h-4 w-4 text-violet-300" />
            </div>
            <p className="display mt-2 text-2xl font-bold text-white">
              {lifetimeStats.tradesCount}
            </p>
            <p className="mono text-[10px] text-gain mt-1">
              ${lifetimeStats.realizedPnl.toLocaleString()} Realized
            </p>
          </div>

          {/* Strategy Lab */}
          <div
            onClick={() => onNavigateToTab('strategy-lab')}
            className="cursor-pointer group rounded-xl border border-white/10 bg-night-950/70 p-4 hover:border-cyan-300/40 transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase">Strategy Lab</span>
              <Sparkles className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="display mt-2 text-2xl font-bold text-white">
              {lifetimeStats.strategyMissionsCount}
            </p>
            <p className="mono text-[10px] text-cyan-300 mt-1">Missions Passed</p>
          </div>

          {/* Community Challenges */}
          <div
            onClick={() => onNavigateToTab('community-challenges')}
            className="cursor-pointer group rounded-xl border border-white/10 bg-night-950/70 p-4 hover:border-amber-300/40 transition-all hover:-translate-y-1"
          >
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase">Community</span>
              <Trophy className="h-4 w-4 text-amber-300" />
            </div>
            <p className="display mt-2 text-2xl font-bold text-white">
              {lifetimeStats.communityWins}
            </p>
            <p className="mono text-[10px] text-amber-300 mt-1">Challenges Won</p>
          </div>
        </div>
      </div>

      {/* 3. XP Progression Breakdown Card */}
      <div className="holo rounded-xl border border-white/10 bg-night-950/70 p-5 shadow-card">
        <h3 className="display text-base font-bold uppercase text-white border-b border-white/10 pb-3">
          Unified XP Aggregation Matrix
        </h3>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 mono text-xs">
          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <span className="text-[10px] text-ink-muted uppercase">Base Profile</span>
            <p className="display mt-1 text-sm font-bold text-white">{xpStats.baseXP} XP</p>
          </div>

          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <span className="text-[10px] text-ink-muted uppercase">Portfolio Builder</span>
            <p className="display mt-1 text-sm font-bold text-cyan-300">+{xpStats.portfolioXP} XP</p>
          </div>

          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <span className="text-[10px] text-ink-muted uppercase">Trading Arena</span>
            <p className="display mt-1 text-sm font-bold text-violet-300">+{xpStats.arenaXP} XP</p>
          </div>

          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <span className="text-[10px] text-ink-muted uppercase">Strategy Lab</span>
            <p className="display mt-1 text-sm font-bold text-cyan-300">+{xpStats.labXP} XP</p>
          </div>

          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <span className="text-[10px] text-ink-muted uppercase">Community & Rewards</span>
            <p className="display mt-1 text-sm font-bold text-gain">+{xpStats.communityXP + xpStats.milestonesXP} XP</p>
          </div>
        </div>
      </div>
    </div>
  )
}
