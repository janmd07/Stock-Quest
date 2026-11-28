import fs from 'node:fs'

const data = JSON.parse(fs.readFileSync('scripts/b20-liquidity-results.json', 'utf-8'))
const active = data.filter(d => d.hasActivePool).sort((a, b) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0))
const circulatingNoPool = data.filter(d => !d.hasActivePool && d.totalSupply > 0)
const unminted = data.filter(d => d.totalSupply === 0)

console.log(`Active: ${active.length}, Circulating No Pool: ${circulatingNoPool.length}, Unminted: ${unminted.length}`)

let md = '### Active B20 Liquidity Pools on Base Mainnet (Verified via DexScreener API)\n\n'
md += '| # | Symbol | Asset Name | Contract Address | Venue | Pair Address | Quote | Liquidity (USD) | Pool Price | 24h Vol (USD) |\n'
md += '|---|---|---|---|---|---|---|---|---|---|\n'

active.forEach((a, i) => {
  md += `| ${i + 1} | **${a.symbol}** | ${a.name} | \`${a.contractAddress}\` | ${a.dexId} | \`${a.pairAddress ? a.pairAddress.slice(0, 10) + '...' : 'N/A'}\` | ${a.quoteTokenSymbol} | $${(a.liquidityUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} | $${(a.priceUsd || 0).toFixed(2)} | $${(a.volume24hUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} |\n`
})

fs.writeFileSync('scripts/active-pools-table.md', md)
console.log('Saved scripts/active-pools-table.md')
