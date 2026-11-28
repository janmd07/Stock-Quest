/**
 * StockQuest Web3 Local Storage Manager
 * Maintains dual-chain portfolio receipts and transaction logs independently.
 * Base Sepolia (84532) and Arc Testnet (5042002) states are isolated.
 */

export interface OnchainRegistrationReceipt {
  portfolioId: string
  chainId: number
  networkName: string
  owner: `0x${string}`
  configHash: `0x${string}`
  txHash: `0x${string}`
  version: number
  registeredAt: string // ISO timestamp
  blockNumber?: number
  explorerUrl: string
  isGenuineOnchain?: boolean
}

export interface OnchainTxLogItem {
  id: string
  chainId: number
  networkName: string
  type: 'register' | 'update' | 'deactivate'
  portfolioId: string
  txHash: `0x${string}`
  timestamp: string
  status: 'confirmed' | 'pending' | 'failed'
  explorerUrl: string
  errorMessage?: string
}

const STORAGE_KEYS = {
  RECEIPTS: (chainId: number) => `stockquest_web3_receipts_${chainId}`,
  TX_LOGS: (chainId: number) => `stockquest_web3_tx_logs_${chainId}`,
  SELECTED_NETWORK: 'stockquest_selected_network_id',
}

// ---------------------------------------------------------------------------
// Receipts Storage
// ---------------------------------------------------------------------------

export function loadOnchainReceipts(chainId: number): OnchainRegistrationReceipt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECEIPTS(chainId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveOnchainReceipt(receipt: OnchainRegistrationReceipt): void {
  try {
    const existing = loadOnchainReceipts(receipt.chainId)
    const filtered = existing.filter(
      (r) => r.portfolioId.toLowerCase() !== receipt.portfolioId.toLowerCase()
    )
    const updated = [receipt, ...filtered]
    localStorage.setItem(STORAGE_KEYS.RECEIPTS(receipt.chainId), JSON.stringify(updated))
  } catch (err) {
    console.error('Failed to save onchain receipt', err)
  }
}

export function getOnchainReceipt(
  chainId: number,
  portfolioId: string
): OnchainRegistrationReceipt | undefined {
  const receipts = loadOnchainReceipts(chainId)
  return receipts.find((r) => r.portfolioId.toLowerCase() === portfolioId.toLowerCase())
}

// ---------------------------------------------------------------------------
// Transaction Log Storage
// ---------------------------------------------------------------------------

export function loadTxLogs(chainId: number): OnchainTxLogItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TX_LOGS(chainId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function appendTxLog(item: OnchainTxLogItem): void {
  try {
    const existing = loadTxLogs(item.chainId)
    const updated = [item, ...existing.slice(0, 49)] // Keep latest 50 txs
    localStorage.setItem(STORAGE_KEYS.TX_LOGS(item.chainId), JSON.stringify(updated))
  } catch (err) {
    console.error('Failed to append tx log', err)
  }
}

export function updateTxLogStatus(
  chainId: number,
  txHash: `0x${string}`,
  status: 'confirmed' | 'failed',
  errorMessage?: string
): void {
  try {
    const existing = loadTxLogs(chainId)
    const updated = existing.map((tx) =>
      tx.txHash.toLowerCase() === txHash.toLowerCase()
        ? { ...tx, status, errorMessage: errorMessage || tx.errorMessage }
        : tx
    )
    localStorage.setItem(STORAGE_KEYS.TX_LOGS(chainId), JSON.stringify(updated))
  } catch (err) {
    console.error('Failed to update tx log', err)
  }
}

// ---------------------------------------------------------------------------
// Selected Network Preference
// ---------------------------------------------------------------------------

export function getStoredSelectedNetworkId(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.SELECTED_NETWORK) || 'base-sepolia'
  } catch {
    return 'base-sepolia'
  }
}

export function setStoredSelectedNetworkId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SELECTED_NETWORK, id)
  } catch {
    // Ignore storage errors
  }
}
