/**
 * Asset Detail & Inspection Modal
 * Phase 8.1: Deep B20 & Legal Prospectus Inspector
 */

import { useState } from 'react'
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Scale,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { BASESCAN_BASE_URL } from '@/lib/baseStocks/canonicalRegistry'
import type { BaseTokenizedStock, StockPriceIntelligence, WalletB20Holding } from '@/lib/baseStocks/types'

interface AssetDetailModalProps {
  stock: BaseTokenizedStock | null
  price?: StockPriceIntelligence
  holding?: WalletB20Holding
  onClose: () => void
}

export function AssetDetailModal({ stock, price, holding, onClose }: AssetDetailModalProps) {
  const [copied, setCopied] = useState(false)

  if (!stock) return null

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(stock.contractAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const basescanUrl = `${BASESCAN_BASE_URL}/address/${stock.contractAddress}`
  const poolPrice = price?.poolPriceUsd ?? null
  const refPrice = price?.referencePriceUsd ?? null
  const gap = price?.priceGapPercent ?? null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-void/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-night-950 p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            {stock.iconUrl ? (
              <img
                src={stock.iconUrl}
                alt={stock.symbol}
                className="h-12 w-12 rounded-xl border border-white/10 bg-white/5 object-cover"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).style.display = 'none'
                }}
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/40 text-cyan-300 font-bold">
                {stock.symbol.slice(0, 3)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 id="asset-modal-title" className="display text-xl font-bold text-white">
                  {stock.name}
                </h2>
                <Badge tone="cyan" className="text-[10px]">
                  {stock.symbol}
                </Badge>
                {stock.isVerified && (
                  <Badge tone="blue" className="flex items-center gap-1 text-[10px]">
                    <ShieldCheck className="h-3 w-3" />
                    Verified B20
                  </Badge>
                )}
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Underlying Equity Ticker: <span className="font-semibold text-white">{stock.underlyingTicker}</span> // Base Mainnet (Chain ID 8453)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Canonical Identity Section */}
        <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-brand-soft font-semibold">
              Canonical Onchain Contract Address
            </span>
            <span className="mono text-[10px] text-cyan-300">Base Mainnet 8453</span>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-void/60 px-3 py-2 font-mono text-xs text-white">
            <span className="truncate">{stock.contractAddress}</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleCopyAddress}
                className="rounded p-1 hover:bg-white/10 text-ink-muted hover:text-white transition-colors"
                title="Copy Address"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
              <a
                href={basescanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded p-1 hover:bg-white/10 text-ink-muted hover:text-cyan-300 transition-colors"
                title="View on BaseScan"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
          <p className="text-[11px] text-ink-2">
            The smart contract address is the definitive onchain identity. StockQuest never relies solely on symbol matching.
          </p>
        </div>

        {/* Pricing & NAV Intelligence */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Pool Price */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-1">
            <span className="mono text-[10px] uppercase text-ink-muted">DEX Pool Price (Base)</span>
            <div className="text-lg font-bold text-white">
              {poolPrice !== null ? `$${poolPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'No Pool'}
            </div>
            <span className="text-[10px] text-ink-muted block truncate">
              {price?.dataSource || 'No active liquidity'}
            </span>
          </div>

          {/* Reference Equity NAV */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="mono text-[10px] uppercase text-ink-muted">Reference Equity NAV</span>
              {price?.isNavOfficial && (
                <span className="mono text-[9px] text-emerald-400 font-semibold">Official NAV</span>
              )}
            </div>
            <div className="text-lg font-bold text-cyan-300">
              {refPrice !== null ? `$${refPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'N/A'}
            </div>
            <span className="text-[10px] text-ink-muted block truncate" title={price?.referenceSource}>
              {price?.referenceSource || 'Official Benchmark'}
            </span>
            {price?.navPriceUpdatedAt && (
              <span className="text-[9px] text-ink-muted block">
                NAV Updated: {new Date(price.navPriceUpdatedAt).toLocaleDateString()}
              </span>
            )}
            <span className="text-[9px] text-amber-200/80 block italic">
              *Accounting benchmark, not executable market price
            </span>
          </div>

          {/* Price Gap % */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-1">
            <span className="mono text-[10px] uppercase text-ink-muted">Price Gap (Pool vs NAV)</span>
            <div className="flex items-center gap-1.5 text-lg font-bold">
              {gap !== null ? (
                <>
                  {gap >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-rose-400" />
                  )}
                  <span className={gap >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {gap >= 0 ? '+' : ''}{gap.toFixed(2)}%
                  </span>
                </>
              ) : (
                <span className="text-ink-muted">N/A</span>
              )}
            </div>
            <span className="text-[10px] text-ink-muted block truncate">
              {gap !== null ? (gap >= 0 ? 'Trading at Premium' : 'Trading at Discount') : 'Requires both prices'}
            </span>
          </div>
        </div>

        {/* Corporate Action Multiplier (ERC-8056) */}
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-950/20 p-4 space-y-3">
          <div className="flex items-center gap-2 text-cyan-200 font-semibold text-xs uppercase tracking-wider">
            <Scale className="h-4 w-4 text-cyan-400" />
            <span>B20 Corporate Action Multiplier (ERC-8056)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-white/10 bg-void/50 p-3 space-y-1">
              <span className="mono text-[10px] text-ink-muted">Current Multiplier Ratio</span>
              <div className="mono text-base font-bold text-white">
                {stock.multiplier.toFixed(8)}x
              </div>
              <p className="text-[10px] text-ink-2">
                1 Raw Token Unit = {stock.multiplier.toFixed(8)} Share Equivalents
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-void/50 p-3 space-y-1">
              <span className="mono text-[10px] text-ink-muted">Token Decimals</span>
              <div className="mono text-base font-bold text-white">
                {stock.decimals} Decimals
              </div>
              <p className="text-[10px] text-ink-2">
                Standard B20 precision (8 decimals vs 18 for ERC-20)
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-void/40 p-3 text-[11px] text-ink-2 space-y-1">
            <span className="font-semibold text-white block">Why standard balanceOf alone is not enough:</span>
            <p>
              Under B20 tokenized equity rules, corporate actions like stock splits, reverse splits, or dividend reinvestment dynamically scale the <code className="text-cyan-300">uiMultiplier()</code> onchain. To evaluate holdings accurately:
            </p>
            <div className="mono text-[10px] bg-void/80 p-2 rounded text-cyan-200 border border-white/5">
              Share Equivalent Balance = Raw Token Units × uiMultiplier()
            </div>
          </div>
        </div>

        {/* Connected Wallet Holdings for this asset */}
        {holding && holding.rawBalance > 0n && (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/20 p-4 space-y-2">
            <span className="mono text-[10px] uppercase tracking-wider text-emerald-300 font-semibold">
              Connected Wallet Holdings
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-ink-muted block text-[10px]">Raw Token Units:</span>
                <span className="font-mono text-sm font-semibold text-white">
                  {holding.normalizedRawUnits.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                </span>
              </div>
              <div>
                <span className="text-ink-muted block text-[10px]">Share Equivalent:</span>
                <span className="font-mono text-sm font-semibold text-emerald-300">
                  {holding.shareEquivalentBalance.toLocaleString(undefined, { maximumFractionDigits: 6 })} shares
                </span>
              </div>
              <div>
                <span className="text-ink-muted block text-[10px]">Estimated Value:</span>
                <span className="font-mono text-sm font-semibold text-white">
                  ${((poolPrice ?? refPrice ?? 0) * holding.shareEquivalentBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Regulatory & Asset Metadata */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3 text-xs">
          <div className="flex items-center gap-1.5 text-white font-semibold uppercase tracking-wider text-[11px]">
            <Info className="h-3.5 w-3.5 text-brand-soft" />
            <span>Securities & Custody Details</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[11px]">
            <div>
              <span className="text-ink-muted block text-[10px]">Global ISIN:</span>
              <span className="text-white">{stock.isin}</span>
            </div>
            <div>
              <span className="text-ink-muted block text-[10px]">ADGM ISIN:</span>
              <span className="text-white">{stock.adgmIsin}</span>
            </div>
            <div>
              <span className="text-ink-muted block text-[10px]">Supply Status:</span>
              <span className={stock.supplyStatus === 'circulating' ? 'text-cyan-300 font-semibold' : 'text-amber-200/80'}>
                {stock.supplyStatus === 'circulating' ? `Circulating (${stock.totalSupply?.toLocaleString()} units)` : 'Unminted / Pre-mint'}
              </span>
            </div>
            <div>
              <span className="text-ink-muted block text-[10px]">Liquidity Venue:</span>
              <span className={poolPrice !== null ? 'text-emerald-400 font-semibold' : 'text-ink-muted'}>
                {poolPrice !== null ? 'Active DEX Pool' : 'No Active Pool'}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-amber-400/20 bg-amber-950/20 p-2.5 text-[10px] text-amber-200/90 space-y-1">
            <span className="font-semibold text-amber-300 uppercase tracking-wider block">Compliance & Regulatory Notice:</span>
            <p>
              {stock.regulatoryNotice || 'Issued under Regulation S / ADGM jurisdiction. Onchain token balance detection does NOT grant or imply legal securities trading eligibility.'}
            </p>
          </div>

          <p className="text-[11px] text-ink-2 leading-relaxed">
            {stock.description}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/5">
            <span className="text-[10px] text-ink-muted">
              Custody: Segregated, bankruptcy-remote broker-custodian under ADGM supervision.
            </span>
            {stock.prospectusUrl && (
              <a
                href={stock.prospectusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mono text-[11px] text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 shrink-0"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Approved Prospectus PDF</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <Button variant="secondary" size="md" onClick={onClose}>
            Close Inspector
          </Button>
        </div>
      </div>
    </div>
  )
}
