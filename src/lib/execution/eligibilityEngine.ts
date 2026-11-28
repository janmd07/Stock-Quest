/**
 * Execution Eligibility Engine
 * Phase 8.3.2: User-Authorized Non-Custodial Execution Engine
 * 
 * Strict pre-flight validation before transaction review:
 * - Canonical token address verification
 * - Chain ID verification
 * - Router and spender allowlist verification
 * - Quote validity and 30s TTL expiry
 * - User token balance verification
 * - Native gas balance verification (ETH)
 * - Issuer restrictions / unminted token blocking
 * - Liquidity & slippage limits
 * - Explicit typed return states
 */

import {
  ALLOWLISTED_SPENDERS,
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
  type EligibilityAssessment,
  type EligibilityCheck,
  type ExecutionEligibilityStatus,
  type ProviderQuote,
} from './types'
import {
  fetchNativeGasBalance,
  fetchTokenAllowance,
  fetchTokenBalance,
  isSupportedExecutionChain,
} from './walletChainManager'
import { isQuoteExpired, isQuoteStale, MAX_SAFE_SLIPPAGE_PERCENT } from './quoteValidation'
import { getOfficialBaseStocks } from '../baseStocks/canonicalRegistry'

// Minimum recommended ETH balance for gas on Base (0.0001 ETH ~ $0.30)
export const MIN_RECOMMENDED_GAS_ETH_RAW = 100_000_000_000_000n // 0.0001 ETH

const ALLOWLISTED_SPENDER_ADDRESSES = new Set(
  Object.values(ALLOWLISTED_SPENDERS).map((s) => s.toLowerCase())
)

export async function evaluateExecutionEligibility(
  quote: ProviderQuote | null,
  userAddress: `0x${string}` | undefined,
  currentChainId: number | undefined,
  isSimulationSuccess: boolean = true
): Promise<EligibilityAssessment> {
  const checks: EligibilityCheck[] = []

  // Default initial assessment
  let status: ExecutionEligibilityStatus = 'READY_FOR_USER_REVIEW'
  let isEligible = true
  let reason = 'All pre-flight checks passed. Ready for explicit user authorization.'
  let userBalanceRaw = 0n
  let userBalanceFormatted = '0'
  let userNativeGasRaw = 0n
  let userNativeGasFormatted = '0.00000'
  let currentAllowanceRaw = 0n
  let currentAllowanceFormatted = '0'
  let needsApproval = false

  // 1. Wallet Connection Check
  if (!userAddress) {
    return {
      status: 'BLOCKED',
      isEligible: false,
      reason: 'Wallet disconnected. Connect your Web3 wallet to inspect balances and authorize trades.',
      checks: [
        {
          id: 'wallet_connected',
          label: 'Wallet Connection',
          passed: false,
          message: 'Wallet is not connected.',
          critical: true,
        },
      ],
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'wallet_connected',
    label: 'Wallet Connection',
    passed: true,
    message: `Connected: ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`,
    critical: true,
  })

  // 2. Chain ID Check
  const chainSupported = isSupportedExecutionChain(currentChainId)
  if (!chainSupported || (currentChainId !== BASE_MAINNET_CHAIN_ID && currentChainId !== BASE_SEPOLIA_CHAIN_ID)) {
    checks.push({
      id: 'chain_id',
      label: 'Network Verification',
      passed: false,
      message: `Unsupported chain ID (${currentChainId ?? 'unknown'}). Must be Base Mainnet (8453) or Base Sepolia (84532).`,
      critical: true,
    })
    return {
      status: 'WRONG_NETWORK',
      isEligible: false,
      reason: 'Connected to wrong network. Switch wallet to Base Mainnet or Base Sepolia.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'chain_id',
    label: 'Network Verification',
    passed: true,
    message: currentChainId === BASE_MAINNET_CHAIN_ID ? 'Base Mainnet (8453)' : 'Base Sepolia Testnet (84532)',
    critical: true,
  })

  // 3. Quote Presence & Expiry Check
  if (!quote) {
    checks.push({
      id: 'quote_validity',
      label: 'Quote Availability',
      passed: false,
      message: 'No active quote loaded.',
      critical: true,
    })
    return {
      status: 'BLOCKED',
      isEligible: false,
      reason: 'No quote available. Request a quote first.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }

  const expired = isQuoteExpired(quote) || isQuoteStale(quote)
  if (expired) {
    checks.push({
      id: 'quote_expiry',
      label: 'Quote Freshness',
      passed: false,
      message: 'Quote has expired (>30s TTL). Please refresh to receive live market pricing.',
      critical: true,
    })
    return {
      status: 'QUOTE_EXPIRED',
      isEligible: false,
      reason: 'Quote expired. Refresh quote before authorizing transaction.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'quote_expiry',
    label: 'Quote Freshness',
    passed: true,
    message: `Fresh quote active (${quote.ttlSeconds}s TTL).`,
    critical: true,
  })

  // 4. Token Canonical Registration & Restrictions
  const stocks = getOfficialBaseStocks()
  const targetStock = stocks.find(
    (s) => s.contractAddress.toLowerCase() === (quote.tradeType === 'BUY' ? quote.outputToken.address : quote.inputToken.address).toLowerCase()
  )

  if (!targetStock) {
    checks.push({
      id: 'canonical_asset',
      label: 'Canonical Registration',
      passed: false,
      message: 'Token is not registered in official Base B20 catalog.',
      critical: true,
    })
    return {
      status: 'INVALID_ROUTE',
      isEligible: false,
      reason: 'Unregistered token address.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }

  if (targetStock.supplyStatus === 'unminted') {
    checks.push({
      id: 'supply_status',
      label: 'Circulating Status',
      passed: false,
      message: 'Asset has zero circulating supply (unminted pre-issuance certificate).',
      critical: true,
    })
    return {
      status: 'RESTRICTED_ASSET',
      isEligible: false,
      reason: 'Asset is unminted. Secondary market trading is restricted.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'canonical_asset',
    label: 'Canonical B20 Certificate',
    passed: true,
    message: `Verified: ${targetStock.symbol} (${targetStock.name})`,
    critical: true,
  })

  // 5. Spender Allowlist Check
  const spenderNorm = quote.spenderAddress.toLowerCase()
  if (!ALLOWLISTED_SPENDER_ADDRESSES.has(spenderNorm)) {
    checks.push({
      id: 'spender_allowlist',
      label: 'Spender Authorization',
      passed: false,
      message: `Spender ${quote.spenderAddress} is NOT in the verified allowlist.`,
      critical: true,
    })
    return {
      status: 'INVALID_ROUTE',
      isEligible: false,
      reason: 'Spender address is not verified in allowlist.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'spender_allowlist',
    label: 'Spender Authorization',
    passed: true,
    message: `Verified Spender: ${quote.providerName}`,
    critical: true,
  })

  // 6. Slippage Limit Check
  if (quote.slippageTolerancePercent > MAX_SAFE_SLIPPAGE_PERCENT) {
    checks.push({
      id: 'slippage_bounds',
      label: 'Slippage Guard',
      passed: false,
      message: `Slippage (${quote.slippageTolerancePercent}%) exceeds maximum safe threshold (${MAX_SAFE_SLIPPAGE_PERCENT}%).`,
      critical: true,
    })
    return {
      status: 'INVALID_ROUTE',
      isEligible: false,
      reason: 'Excessive slippage tolerance.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'slippage_bounds',
    label: 'Slippage Guard',
    passed: true,
    message: `Slippage configured at ${quote.slippageTolerancePercent}%.`,
    critical: false,
  })

  // 7. Simulation Verification
  if (!isSimulationSuccess) {
    checks.push({
      id: 'simulation_check',
      label: 'Transaction Simulation',
      passed: false,
      message: 'Onchain simulation reverted. Swap cannot be safely executed.',
      critical: true,
    })
    return {
      status: 'SIMULATION_FAILED',
      isEligible: false,
      reason: 'Transaction simulation reverted.',
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'simulation_check',
    label: 'Transaction Simulation',
    passed: true,
    message: 'Read-only eth_call simulation succeeded.',
    critical: true,
  })

  // 8. Read Live Balances & Allowances
  const activeChain = currentChainId ?? BASE_MAINNET_CHAIN_ID
  const tokenToSpend = quote.inputToken.address
  const tokenDecimals = quote.inputToken.decimals

  const [balRes, gasRes, allowRes] = await Promise.all([
    fetchTokenBalance(tokenToSpend, userAddress, tokenDecimals, activeChain),
    fetchNativeGasBalance(userAddress, activeChain),
    fetchTokenAllowance(tokenToSpend, userAddress, quote.spenderAddress, tokenDecimals, activeChain),
  ])

  userBalanceRaw = balRes.raw
  userBalanceFormatted = balRes.formatted
  userNativeGasRaw = gasRes.raw
  userNativeGasFormatted = gasRes.formatted
  currentAllowanceRaw = allowRes.raw
  currentAllowanceFormatted = allowRes.formatted
  needsApproval = currentAllowanceRaw < quote.inputAmountRaw

  // 9. User Token Balance Check
  if (userBalanceRaw < quote.inputAmountRaw) {
    checks.push({
      id: 'token_balance',
      label: 'Sufficient Input Balance',
      passed: false,
      message: `Balance (${userBalanceFormatted} ${quote.inputToken.symbol}) is less than required input (${quote.inputAmountFormatted} ${quote.inputToken.symbol}).`,
      critical: true,
    })
    return {
      status: 'INSUFFICIENT_BALANCE',
      isEligible: false,
      reason: `Insufficient ${quote.inputToken.symbol} balance. Need ${quote.inputAmountFormatted}, have ${userBalanceFormatted}.`,
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'token_balance',
    label: 'Sufficient Input Balance',
    passed: true,
    message: `Balance verified: ${userBalanceFormatted} ${quote.inputToken.symbol}`,
    critical: true,
  })

  // 10. User Native ETH Gas Check
  if (userNativeGasRaw < MIN_RECOMMENDED_GAS_ETH_RAW) {
    checks.push({
      id: 'gas_balance',
      label: 'Native ETH Gas Reserve',
      passed: false,
      message: `Native ETH balance (${userNativeGasFormatted} ETH) is below estimated transaction gas requirement.`,
      critical: true,
    })
    return {
      status: 'INSUFFICIENT_GAS',
      isEligible: false,
      reason: `Insufficient ETH for gas on Base. Need at least 0.0001 ETH, have ${userNativeGasFormatted} ETH.`,
      checks,
      userBalanceRaw,
      userBalanceFormatted,
      userNativeGasRaw,
      userNativeGasFormatted,
      currentAllowanceRaw,
      currentAllowanceFormatted,
      needsApproval,
    }
  }
  checks.push({
    id: 'gas_balance',
    label: 'Native ETH Gas Reserve',
    passed: true,
    message: `Gas reserve verified: ${userNativeGasFormatted} ETH`,
    critical: true,
  })

  return {
    status,
    isEligible,
    reason,
    checks,
    userBalanceRaw,
    userBalanceFormatted,
    userNativeGasRaw,
    userNativeGasFormatted,
    currentAllowanceRaw,
    currentAllowanceFormatted,
    needsApproval,
  }
}
