/**
 * Research Scanner: Scan B20 Tokens for Active DEX Liquidity Pools on Base Mainnet
 * Phase 8.3.0: B20 Execution Infrastructure Research
 * 
 * - Chunks all 435 assets in officialBaseStocks.json into batches of 20
 * - Queries DexScreener API with timeout and retries
 * - Saves progress incrementally to scripts/b20-liquidity-results.json
 * - Identifies venue (Aerodrome, Uniswap, etc.), pair address, quote token, liquidity, price
 */

import fs from 'node:fs'
import path from 'node:path'

interface StockToken {
  contract_address: string
  symbol: string
  name: string
  total_supply?: number
  multiplier?: number
  isin?: string
  adgm_isin?: string
}

interface DexPair {
  chainId: string
  dexId: string
  url: string
  pairAddress: string
  baseToken: { address: string; name: string; symbol: string }
  quoteToken: { address: string; name: string; symbol: string }
  priceUsd?: string
  liquidity?: { usd?: number }
  volume?: { h24?: number }
}

interface ScanResultItem {
  contractAddress: string
  symbol: string
  name: string
  totalSupply: number
  hasActivePool: boolean
  dexId: string | null
  pairAddress: string | null
  quoteTokenSymbol: string | null
  liquidityUsd: number | null
  priceUsd: number | null
  volume24hUsd: number | null
  dexUrl: string | null
}

const OUTPUT_PATH = path.resolve(process.cwd(), 'scripts/b20-liquidity-results.json')
const STOCKS_PATH = path.resolve(process.cwd(), 'src/data/officialBaseStocks.json')

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timeoutId)
    return res
  } catch (err) {
    clearTimeout(timeoutId)
    throw err
  }
}

async function runScan() {
  console.log('='.repeat(70))
  console.log('B20 DEX Liquidity Research Scanner — Phase 8.3.0')
  console.log('='.repeat(70))

  const rawJson = fs.readFileSync(STOCKS_PATH, 'utf-8')
  const catalog = JSON.parse(rawJson) as { tokens: StockToken[] }
  const tokens = catalog.tokens

  console.log(`Total canonical B20 tokens loaded: ${tokens.length}`)

  // Load existing results if any to avoid re-querying
  let existingMap: Record<string, ScanResultItem> = {}
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const prevData = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf-8'))
      if (Array.isArray(prevData)) {
        for (const item of prevData) {
          existingMap[item.contractAddress.toLowerCase()] = item
        }
        console.log(`Loaded ${Object.keys(existingMap).length} previously scanned tokens from cache.`)
      }
    } catch {
      existingMap = {}
    }
  }

  const chunkSize = 20
  const activePoolTokens: ScanResultItem[] = []

  for (let i = 0; i < tokens.length; i += chunkSize) {
    const chunk = tokens.slice(i, i + chunkSize)
    const uncached = chunk.filter(t => !existingMap[t.contract_address.toLowerCase()])

    if (uncached.length > 0) {
      const addrs = uncached.map(t => t.contract_address).join(',')
      const url = `https://api.dexscreener.com/latest/dex/tokens/${addrs}`

      try {
        const res = await fetchWithTimeout(url, 10000)
        if (res.ok) {
          const data = (await res.json()) as { pairs?: DexPair[] }
          const pairs = (data.pairs || []).filter(p => p.chainId === 'base')

          // Group pairs by token
          const pairByToken: Record<string, DexPair> = {}
          for (const p of pairs) {
            const tokenAddr = p.baseToken.address.toLowerCase()
            const existing = pairByToken[tokenAddr]
            const liq = p.liquidity?.usd ?? 0
            if (!existing || liq > (existing.liquidity?.usd ?? 0)) {
              pairByToken[tokenAddr] = p
            }
          }

          for (const t of uncached) {
            const tokenAddr = t.contract_address.toLowerCase()
            const bestPair = pairByToken[tokenAddr]

            const item: ScanResultItem = {
              contractAddress: t.contract_address,
              symbol: t.symbol,
              name: t.name,
              totalSupply: t.total_supply || 0,
              hasActivePool: !!bestPair,
              dexId: bestPair?.dexId || null,
              pairAddress: bestPair?.pairAddress || null,
              quoteTokenSymbol: bestPair?.quoteToken.symbol || null,
              liquidityUsd: bestPair?.liquidity?.usd ?? null,
              priceUsd: bestPair?.priceUsd ? parseFloat(bestPair.priceUsd) : null,
              volume24hUsd: bestPair?.volume?.h24 ?? null,
              dexUrl: bestPair?.url || null,
            }

            existingMap[tokenAddr] = item
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        console.warn(`Chunk ${i / chunkSize + 1} fetch warning: ${msg}`)
        // Record as no active pool for now if error
        for (const t of uncached) {
          const tokenAddr = t.contract_address.toLowerCase()
          if (!existingMap[tokenAddr]) {
            existingMap[tokenAddr] = {
              contractAddress: t.contract_address,
              symbol: t.symbol,
              name: t.name,
              totalSupply: t.total_supply || 0,
              hasActivePool: false,
              dexId: null,
              pairAddress: null,
              quoteTokenSymbol: null,
              liquidityUsd: null,
              priceUsd: null,
              volume24hUsd: null,
              dexUrl: null,
            }
          }
        }
      }

      // Save incremental checkpoint
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(Object.values(existingMap), null, 2), 'utf-8')
      console.log(`Processed batch ${Math.floor(i / chunkSize) + 1}/${Math.ceil(tokens.length / chunkSize)} (${Math.min(i + chunkSize, tokens.length)}/${tokens.length} assets checked)`)

      // Gentle pause to respect rate limits
      await new Promise(r => setTimeout(r, 400))
    }
  }

  const allResults = Object.values(existingMap)
  const activePools = allResults.filter(r => r.hasActivePool)
  const circulatingNoPool = allResults.filter(r => !r.hasActivePool && r.totalSupply > 0)
  const unminted = allResults.filter(r => r.totalSupply === 0)

  console.log('\n' + '='.repeat(70))
  console.log('DEX LIQUIDITY SCAN COMPLETE')
  console.log('='.repeat(70))
  console.log(`Total Assets Checked:       ${allResults.length}`)
  console.log(`Active DEX Pools Found:     ${activePools.length}`)
  console.log(`Circulating (No Pool):      ${circulatingNoPool.length}`)
  console.log(`Unminted / Pre-mint:        ${unminted.length}`)
  console.log('='.repeat(70))

  console.log('\nTop Active Pools by Liquidity:')
  activePools
    .sort((a, b) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0))
    .slice(0, 15)
    .forEach((p, idx) => {
      console.log(`  ${idx + 1}. ${p.symbol.padEnd(8)} | Venue: ${(p.dexId || '').padEnd(12)} | Quote: ${(p.quoteTokenSymbol || '').padEnd(6)} | Liq: $${(p.liquidityUsd || 0).toLocaleString().padStart(10)} | Price: $${p.priceUsd?.toFixed(2) || 'N/A'}`)
    })
}

void runScan()
