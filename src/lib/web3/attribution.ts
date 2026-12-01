/**
 * Base Builder Code Attribution (ERC-8021)
 * Official Builder Identity: bc_1c8q8gk3
 *
 * Centralizes ERC-8021 attribution suffix generation, validation, deduplication,
 * and network-scoped attachment for Base Mainnet (8453) and Base Sepolia (84532).
 * Arc Testnet (5042002) and read-only calls (eth_call) remain strictly unaffected.
 */

import { Attribution } from 'ox/erc8021'
import { concat, type Hex } from 'viem'

/** Official Base Dashboard Builder Code for StockQuest */
export const BUILDER_CODE = 'bc_1c8q8gk3' as const

/** Standard ERC-8021 16-byte marker (0x8021 repeated 8 times) */
export const ERC8021_MARKER: Hex = Attribution.ercSuffix

/** Canonical Registry Schema ID (0) */
export const ERC8021_SCHEMA_ID = 0 as const

/** Base networks eligible for Base Builder Code attribution */
export const BASE_ATTRIBUTION_CHAIN_IDS = [
  8453, // Base Mainnet
  84532, // Base Sepolia Testnet
] as const

/**
 * Official ERC-8021 data suffix generated via ox/erc8021:
 * Attribution.toDataSuffix({ codes: ['bc_1c8q8gk3'] })
 * Encoded value: 0x62635f3163387138676b330b0080218021802180218021802180218021
 */
export const BASE_BUILDER_DATA_SUFFIX: Hex = Attribution.toDataSuffix({
  codes: [BUILDER_CODE],
})

/** Validate the generated ERC-8021 suffix at module load time */
if (!validateBuilderDataSuffix(BASE_BUILDER_DATA_SUFFIX)) {
  throw new Error(
    `Invalid ERC-8021 Base Builder data suffix generated for code "${BUILDER_CODE}".`
  )
}

/**
 * Returns true if the chain ID is a supported Base network (Base Mainnet 8453 or Base Sepolia 84532).
 * Explicitly excludes Arc Testnet (5042002) and all non-Base chains.
 */
export function isBaseAttributionChain(chainId?: number): boolean {
  return chainId === 8453 || chainId === 84532
}

/**
 * Validates that a hex suffix conforms to ERC-8021 Schema 0 for the official Builder Code.
 */
export function validateBuilderDataSuffix(suffix: string): boolean {
  if (!suffix || typeof suffix !== 'string') return false
  const normalized = suffix.toLowerCase()
  if (!normalized.startsWith('0x')) return false
  if (!normalized.endsWith(ERC8021_MARKER.slice(2).toLowerCase())) return false

  try {
    const parsed = Attribution.fromData(normalized as Hex)
    if (!parsed || parsed.id !== ERC8021_SCHEMA_ID) return false
    if (!('codes' in parsed) || !Array.isArray(parsed.codes)) return false
    return parsed.codes.length === 1 && parsed.codes[0] === BUILDER_CODE
  } catch {
    return false
  }
}

/**
 * Returns the Base Builder ERC-8021 data suffix when targeting a Base network,
 * or undefined when targeting non-Base chains (e.g., Arc Testnet 5042002).
 */
export function getBaseBuilderDataSuffix(chainId?: number): Hex | undefined {
  return isBaseAttributionChain(chainId) ? BASE_BUILDER_DATA_SUFFIX : undefined
}

/**
 * Detects whether calldata already carries an ERC-8021 attribution suffix
 * (or specifically the official Base Builder suffix) to prevent duplicate appending.
 */
export function hasBuilderAttribution(data?: string): boolean {
  if (!data || typeof data !== 'string') return false
  const normalized = data.toLowerCase()
  if (!normalized.startsWith('0x')) return false

  const markerHex = ERC8021_MARKER.slice(2).toLowerCase()
  if (!normalized.endsWith(markerHex)) return false

  try {
    const parsed = Attribution.fromData(normalized as Hex)
    return parsed !== undefined
  } catch {
    return normalized.endsWith(BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase())
  }
}

/**
 * Safely appends the ERC-8021 Base Builder suffix to ABI-encoded calldata for Base chains.
 * - Preserves original function selector, arguments, and length.
 * - Never appends a duplicate suffix if ERC-8021 metadata is already present.
 * - Leaves calldata untouched for non-Base chains (e.g., Arc Testnet 5042002).
 */
export function appendBuilderAttribution(
  data: Hex | undefined,
  chainId?: number
): Hex {
  const baseData: Hex = data && data.startsWith('0x') ? data : '0x'

  if (!isBaseAttributionChain(chainId)) {
    return baseData
  }

  if (hasBuilderAttribution(baseData)) {
    return baseData
  }

  return concat([baseData, BASE_BUILDER_DATA_SUFFIX])
}

/**
 * Removes the trailing BASE_BUILDER_DATA_SUFFIX if present.
 * Useful when passing an already-constructed transaction into Viem/Wagmi's `sendTransaction`,
 * which concatenates `dataSuffix` internally.
 */
export function stripBuilderAttribution(data?: Hex): Hex {
  if (!data || !data.startsWith('0x')) return '0x'
  const suffixBody = BASE_BUILDER_DATA_SUFFIX.slice(2).toLowerCase()
  if (data.toLowerCase().endsWith(suffixBody)) {
    const stripped = data.slice(0, data.length - suffixBody.length)
    return (stripped === '0x' || stripped.length >= 2 ? stripped : '0x') as Hex
  }
  return data
}

/**
 * Builds EIP-5792 / Wagmi `useSendCalls` capabilities with ERC-8021 `dataSuffix`
 * on Base networks, or undefined on non-Base chains.
 */
export function getSendCallsAttributionCapabilities(
  chainId?: number
): { dataSuffix: { value: Hex; optional: boolean } } | undefined {
  if (!isBaseAttributionChain(chainId)) return undefined
  return {
    dataSuffix: {
      value: BASE_BUILDER_DATA_SUFFIX,
      optional: true,
    },
  }
}

/**
 * Applies ERC-8021 attribution directly to a Wagmi/Viem write or sendTransaction parameter object
 * on Base networks while leaving Arc Testnet parameters unchanged.
 */
export function withBaseBuilderWriteParams<T extends Record<string, unknown>>(
  params: T,
  chainId?: number
): T & { dataSuffix?: Hex } {
  const dataSuffix = getBaseBuilderDataSuffix(chainId)
  if (!dataSuffix) {
    return params as T & { dataSuffix?: Hex }
  }
  return {
    ...params,
    dataSuffix,
  }
}

/**
 * Prepares safe parameters for Wagmi `sendTransaction` / Viem `walletClient.sendTransaction`
 * from a pre-built transaction (which may already carry attributed calldata), ensuring
 * `dataSuffix` is passed through Wagmi without ever duplicating the suffix bytes.
 */
export function toAttributedSendTransactionParams(
  tx: {
    to: `0x${string}`
    data?: Hex
    value?: bigint
    chainId?: number
  },
  chainIdOverride?: number
): {
  to: `0x${string}`
  data: Hex
  value?: bigint
  chainId?: number
  dataSuffix?: Hex
} {
  const effectiveChainId = chainIdOverride ?? tx.chainId
  const dataSuffix = getBaseBuilderDataSuffix(effectiveChainId)
  const cleanData = dataSuffix ? stripBuilderAttribution(tx.data) : (tx.data ?? '0x')

  return {
    to: tx.to,
    data: cleanData,
    ...(tx.value !== undefined ? { value: tx.value } : {}),
    ...(effectiveChainId !== undefined ? { chainId: effectiveChainId } : {}),
    ...(dataSuffix ? { dataSuffix } : {}),
  }
}

export interface RawTransactionRequest {
  to?: `0x${string}` | string
  from?: `0x${string}` | string
  data?: Hex | string
  value?: Hex | bigint | string
  gas?: Hex | bigint | string
  chainId?: number | Hex
}

/**
 * Safely applies ERC-8021 Base Builder attribution to raw `eth_sendTransaction` payloads
 * (e.g., direct EIP-1193 `window.ethereum.request`), preserving `to`, `value`, `from`,
 * and existing ABI calldata. Never modifies read-only calls (`eth_call`).
 */
export function applyAttributionToRawTransaction<T extends RawTransactionRequest>(
  tx: T,
  explicitChainId?: number
): T {
  const resolvedChainId =
    explicitChainId ??
    (typeof tx.chainId === 'number'
      ? tx.chainId
      : typeof tx.chainId === 'string' && tx.chainId.startsWith('0x')
        ? Number.parseInt(tx.chainId, 16)
        : undefined)

  if (!isBaseAttributionChain(resolvedChainId)) {
    return tx
  }

  const currentData = (tx.data && typeof tx.data === 'string' ? tx.data : '0x') as Hex
  return {
    ...tx,
    data: appendBuilderAttribution(currentData, resolvedChainId),
  }
}
