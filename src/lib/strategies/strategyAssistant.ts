/**
 * Programmable Strategy Engine — AI Strategy Assistant
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Generates structured, deterministic analytical explanations for programmable strategies.
 * Provides diagnosis for concentration, portfolio drift, pricing gaps, blocked assets, and rule violations.
 * 
 * Strict disclaimers:
 * - Read-only analysis and rule explanations.
 * - Does NOT guarantee returns or endorse financial speculation.
 * - Explains onchain Base B20 mechanics and data provenance clearly.
 */

import type { 
  ProgrammableStrategy, 
  StrategyAnalytics, 
  RuleEvaluationResult, 
  RebalancePlan,
  AIStrategyExplanation 
} from './types'

export interface AIAssistantInput {
  strategy: ProgrammableStrategy
  analytics: StrategyAnalytics
  ruleResults: RuleEvaluationResult[]
  rebalancePlan?: RebalancePlan
}

/**
 * Generate a comprehensive, deterministic AI strategy diagnosis and advisory explanation.
 */
export function generateAIStrategyExplanation(input: AIAssistantInput): AIStrategyExplanation {
  const { strategy, analytics, ruleResults, rebalancePlan } = input

  const assetCount = strategy.allocations.length
  const blockedRules = ruleResults.filter(r => r.status === 'BLOCKED')
  const warningRules = ruleResults.filter(r => r.status === 'WARNING')
  const unmintedAssets = strategy.allocations.filter(a => a.supplyStatus === 'unminted')

  // 1. Summary
  let summary = `Strategy "${strategy.name}" allocates across ${assetCount} Base tokenized stock${assetCount === 1 ? '' : 's'} with a total target budget of $${strategy.budgetUsd.toLocaleString()}. `
  if (blockedRules.length > 0) {
    summary += `⚠️ Currently flagged with ${blockedRules.length} blocking rule issue${blockedRules.length === 1 ? '' : 's'} requiring adjustment before rebalancing can proceed.`
  } else if (warningRules.length > 0) {
    summary += `Portfolio is operational with ${warningRules.length} advisory warning${warningRules.length === 1 ? '' : 's'}. Risk profile is rated ${analytics.overallRiskLevel}.`
  } else {
    summary += `Portfolio satisfies all configured rule thresholds with a Diversification Score of ${analytics.diversificationScore}/100 and a ${analytics.overallRiskLevel} risk profile.`
  }

  // 2. Concentration Diagnosis
  let concentrationDiagnosis = `Herfindahl-Hirschman Index (HHI) is ${analytics.herfindahlIndex.toLocaleString()} out of 10,000, indicating `
  if (analytics.herfindahlIndex > 2500) {
    concentrationDiagnosis += `high portfolio concentration. The top asset accounts for ${analytics.topAssetConcentration.toFixed(1)}% and top 3 assets represent ${analytics.top3Concentration.toFixed(1)}% of total allocation. `
  } else if (analytics.herfindahlIndex > 1500) {
    concentrationDiagnosis += `moderate concentration. Top 3 assets comprise ${analytics.top3Concentration.toFixed(1)}% of the target portfolio. `
  } else {
    concentrationDiagnosis += `well-balanced diversification across holdings. The top asset is ${analytics.topAssetConcentration.toFixed(1)}%, well within standard risk bounds. `
  }
  if (analytics.targetCashPercent > 0) {
    concentrationDiagnosis += `Cash reserve is maintained at ${analytics.targetCashPercent.toFixed(1)}%.`
  } else {
    concentrationDiagnosis += `No cash reserve is allocated, leaving the strategy 100% exposed to equity volatility.`
  }

  // 3. Drift Assessment
  let driftAssessment = ''
  if (analytics.maxDriftPercent === 0) {
    driftAssessment = `No allocation drift detected. Target weights match current wallet holdings, or holdings have not yet been established.`
  } else if (analytics.maxDriftPercent <= strategy.rules.rebalanceDriftThresholdPercent) {
    driftAssessment = `Maximum portfolio drift is ${analytics.maxDriftPercent.toFixed(1)}%, which is within your configured rebalance threshold of ${strategy.rules.rebalanceDriftThresholdPercent}%. No immediate rebalancing is warranted.`
  } else {
    driftAssessment = `Maximum portfolio drift has reached ${analytics.maxDriftPercent.toFixed(1)}%, exceeding your ${strategy.rules.rebalanceDriftThresholdPercent}% threshold. Portfolio rebalancing is recommended to realign weights.`
  }

  // 4. Liquidity & Risk Notice
  const notices: string[] = []
  if (unmintedAssets.length > 0) {
    notices.push(`${unmintedAssets.length} asset(s) (${unmintedAssets.map(a => a.symbol).join(', ')}) have zero circulating supply on Base (unminted certificates).`)
  }
  if (rebalancePlan && rebalancePlan.blockedItemsCount > 0) {
    notices.push(`${rebalancePlan.blockedItemsCount} asset(s) are blocked from rebalancing proposals due to liquidity, pricing gap, or unminted status.`)
  }
  const priceGapRule = ruleResults.find(r => r.ruleId === 'max-price-gap' && r.status !== 'PASS')
  if (priceGapRule) {
    notices.push(`DEX pool price to reference NAV gap alert: ${priceGapRule.message}`)
  }

  const liquidityAndRiskNotice = notices.length > 0
    ? `Onchain Risk Alerts:\n• ` + notices.join('\n• ')
    : `All assets have active Base DEX liquidity and conform to maximum price gap thresholds (${strategy.rules.maxPriceGapPercent}%).`

  // 5. Suggested Adjustments
  const suggestedAdjustments: string[] = []

  if (analytics.topAssetConcentration > strategy.rules.maxAllocationPerAsset) {
    suggestedAdjustments.push(
      `Trim the top holding from ${analytics.topAssetConcentration.toFixed(1)}% to below ${strategy.rules.maxAllocationPerAsset}% to comply with single-asset concentration limits.`
    )
  }

  if (analytics.targetCashPercent < strategy.rules.minCashReservePercent) {
    suggestedAdjustments.push(
      `Increase cash reserve from ${analytics.targetCashPercent.toFixed(1)}% to at least ${strategy.rules.minCashReservePercent}% to provide liquidity buffer.`
    )
  }

  if (unmintedAssets.length > 0 && !strategy.rules.allowUnmintedAssets) {
    suggestedAdjustments.push(
      `Replace unminted asset(s) (${unmintedAssets.map(a => a.symbol).join(', ')}) with circulating Base stocks like AAPLc or NVDAc.`
    )
  }

  if (analytics.diversificationScore < 60 && assetCount < 4) {
    suggestedAdjustments.push(
      `Add 1–2 uncorrelated Base tokenized stocks from different market sectors to lift your Diversification Score above 70.`
    )
  }

  if (suggestedAdjustments.length === 0) {
    suggestedAdjustments.push(
      `Maintain current configuration. Monitor Base DEX pool depth and NAV price updates regularly.`
    )
  }

  return {
    summary,
    concentrationDiagnosis,
    driftAssessment,
    liquidityAndRiskNotice,
    suggestedAdjustments,
    isDeterministicFallback: true,
  }
}
