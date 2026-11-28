import type { ChallengeCategory, ChallengeDifficulty } from './types'

export interface CreateChallengeInput {
  title: string
  description: string
  category: ChallengeCategory
  difficulty: ChallengeDifficulty
  startingBankroll: number
  durationMinutes: number
  targetProfitPercent: number
  maxDrawdownPercent: number
  minTradesRequired: number
  xpReward: number
}

export const ALLOWED_XP_REWARDS = [150, 250, 350, 500]

export interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

export function validateChallengeCreation(input: CreateChallengeInput): ValidationResult {
  const errors: Record<string, string> = {}

  // 1. Title validation
  if (!input.title || input.title.trim().length < 3) {
    errors.title = 'Challenge title must be at least 3 characters.'
  } else if (input.title.trim().length > 60) {
    errors.title = 'Challenge title cannot exceed 60 characters.'
  }

  // 2. Description validation
  if (!input.description || input.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters explaining the objective.'
  } else if (input.description.trim().length > 300) {
    errors.description = 'Description cannot exceed 300 characters.'
  }

  // 3. Bankroll bounds ($10,000 to $250,000)
  if (!input.startingBankroll || isNaN(input.startingBankroll)) {
    errors.startingBankroll = 'Starting bankroll is required.'
  } else if (input.startingBankroll < 10_000) {
    errors.startingBankroll = 'Minimum starting bankroll is $10,000.'
  } else if (input.startingBankroll > 250_000) {
    errors.startingBankroll = 'Maximum starting bankroll is $250,000.'
  }

  // 4. Duration bounds (5 to 60 minutes)
  if (!input.durationMinutes || isNaN(input.durationMinutes)) {
    errors.durationMinutes = 'Duration is required.'
  } else if (input.durationMinutes < 5) {
    errors.durationMinutes = 'Minimum duration is 5 minutes.'
  } else if (input.durationMinutes > 60) {
    errors.durationMinutes = 'Maximum duration is 60 minutes.'
  }

  // 5. Target Return bounds (1.0% to 30.0%)
  if (input.targetProfitPercent === undefined || isNaN(input.targetProfitPercent)) {
    errors.targetProfitPercent = 'Target return is required.'
  } else if (input.targetProfitPercent < 1.0) {
    errors.targetProfitPercent = 'Minimum target return is 1.0%.'
  } else if (input.targetProfitPercent > 30.0) {
    errors.targetProfitPercent = 'Maximum target return is 30.0%.'
  }

  // 6. Max Drawdown bounds (2.0% to 20.0%)
  if (input.maxDrawdownPercent === undefined || isNaN(input.maxDrawdownPercent)) {
    errors.maxDrawdownPercent = 'Max drawdown limit is required.'
  } else if (input.maxDrawdownPercent < 2.0) {
    errors.maxDrawdownPercent = 'Minimum drawdown tolerance is 2.0%.'
  } else if (input.maxDrawdownPercent > 20.0) {
    errors.maxDrawdownPercent = 'Maximum drawdown ceiling cannot exceed 20.0%.'
  }

  // 7. Minimum trades count (1 to 25)
  if (input.minTradesRequired === undefined || isNaN(input.minTradesRequired)) {
    errors.minTradesRequired = 'Minimum trades count is required.'
  } else if (input.minTradesRequired < 1) {
    errors.minTradesRequired = 'At least 1 trade is required.'
  } else if (input.minTradesRequired > 25) {
    errors.minTradesRequired = 'Cannot require more than 25 trades.'
  }

  // 8. Safe XP Reward Tier validation
  if (!ALLOWED_XP_REWARDS.includes(input.xpReward)) {
    errors.xpReward = `XP reward must be one of the safe tiers: ${ALLOWED_XP_REWARDS.join(', ')} XP.`
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
