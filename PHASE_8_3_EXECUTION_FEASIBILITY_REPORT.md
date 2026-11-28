# Phase 8.3.0: B20 Execution Infrastructure Research & Feasibility Report

**Project:** StockQuest — Programmable Stock Markets Track (Base Stocks Maxxing)  
**Research Phase:** Phase 8.3.0 (Strictly Read-Only Research & Feasibility Analysis)  
**Date of Verification:** November 27, 2026  
**Target Blockchain:** Base Mainnet (Chain ID: 8453)  

---

## 1. Executive Feasibility Verdict

### Can StockQuest Execute Real Onchain Trades for Base Tokenized Stocks?
**YES, but with strict structural constraints:**
1. **Primary Viable Venue:** Real onchain BUY/SELL execution is feasible on Base Mainnet primarily through **Aerodrome Finance** (v2 Volatile AMM and Slipstream concentrated liquidity router). Aerodrome hosts **45 out of 50 (90%)** of all active B20 tokenized stock pools on Base, paired against native **USDC**.
2. **Secondary Viable Venue:** **Uniswap v3** hosts **5 active pools** (most notably `ANTc` Anthropic pre-IPO with $124K liquidity and `TSLAc` with $42K liquidity).
3. **Tradability Boundaries:** Out of 435 registered Coinbase B20 certificates:
   - **40 assets** possess sufficient onchain liquidity ($\ge \$10,000$) for executable algorithmic trading.
   - **9 assets** have micro-pools with insufficient liquidity ($< \$10,000$), risking severe slippage.
   - **1 asset** (`DJTc`) has a zero-liquidity defunct pool.
   - **88 assets** have positive minted supply but **zero active liquidity pools** (`NO_ACTIVE_POOL`), making onchain DEX execution impossible at this time.
   - **297 assets** have zero circulating supply (`UNMINTED / PRE-MINT`) and must remain strictly blocked.
4. **Best Routing Architecture:** Client-side swap aggregation via **0x Swap API v2 (Base)** or direct **Aerodrome Router v2** calls, utilizing exact-amount token approvals, 30-second quote expiry, and local `eth_call` transaction simulation.

---

## 2. Official B20 Asset & Issuer Verification

| Parameter | Verified Specification | Evidence Source | Evidence Classification |
|---|---|---|---|
| **Canonical Chain ID** | `8453` (Base Mainnet) | Base Network Docs / Viem | Official documentation |
| **Token Standard** | B20 (ERC-8056 UI Multiplier) | Coinbase Tokenized Stock API | Official documentation |
| **Token Decimals** | 8 decimals (standard across B20 equities) | Onchain contract read (`decimals()`) | Verified onchain evidence |
| **Multiplier Precision** | 18 decimals (WAD ratio, $1.0 = 10^{18}$) | Onchain contract read (`uiMultiplier()`) | Verified onchain evidence |
| **Official Issuer** | Coinbase Onchain SPV Ltd | ADGM Prospectus Disclosures | Official documentation |
| **Central Securities Depositary** | Onchain Marketplace Ltd (ADGM regulated) | Coinbase Tokenized Stock API metadata | Official documentation |
| **Custodian & Broker-Dealer** | Segregated bankruptcy-remote custody | Coinbase Tokenized Stock Prospectus | Official documentation |
| **Dividend / Split Handling** | Reinvested into shares via dynamic `uiMultiplier` | Base Tokenized Stock Overview | Official documentation |
| **Jurisdictional Boundary** | Non-US investors under ADGM regulatory framework | Coinbase Legal Disclosures | Official documentation |

---

## 3. Trading Venue Discovery & Comparative Assessment

We systematically audited five Base venues for B20 execution readiness:

### 1. Aerodrome Finance (Score: 9.5/10 — Recommended Primary Execution Route)
* **Router Contracts:** `0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43` (v2 Router), `0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5` (Slipstream).
* **Pool Share:** 45 active B20 pools. Deepest liquidity: `NVDAc` ($1.88M), `GOOGLc` ($1.70M), `AMZNc` ($1.55M), `SNDKc` ($1.38M), `SPCXc` ($1.06M), `METAc` ($770K).
* **Trading Pair:** Strictly native USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`).
* **Integration Method:** Standard `swapExactTokensForTokens` with `Route[]` paths. Fully permissionless onchain settlement.

### 2. Uniswap v3 on Base (Score: 7.5/10 — Recommended Secondary Route)
* **Router Contracts:** `0x2626664c2603336E57B271c5C0b26F421741e481` (SwapRouter02).
* **Pool Share:** 5 active B20 pools (`ANTc`, `TSLAc`, `AMDc`, `PLTRc`, `CRCLc`).
* **Quoter:** `IQuoterV2` (`0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a`).
* **Value:** Essential for accessing high-demand tech assets not actively paired on Aerodrome (e.g. Anthropic `ANTc`).

### 3. 0x Protocol Swap API v2 (Score: 9.0/10 — Recommended Aggregator Engine)
* **Endpoint:** `https://api.0x.org/swap/v2/quote?chainId=8453`
* **Spender Target:** `0x0000000000001fF3684f28c67538d4D072C22734` (AllowanceHolder).
* **Value:** Unified client-side API that automatically splits or routes orders across Aerodrome and Uniswap v3 with guaranteed prices and minimum output bounds.

### 4. 1inch Aggregator (Score: 6.5/10 — Viable Backup)
* **Router:** `0x111111125421ca6dc452d289314280a0f8842a65` (Router v6).
* **Drawback:** Strict API key enforcement and developer tier rate limits.

### 5. CoW Swap (Score: 2.0/10 — Not Feasible for B20)
* **Drawback:** Independent solver network on Base currently does not maintain active B20 token liquidity feeds; high order expiration rates.

---

## 4. End-to-End Non-Custodial Execution Architecture

```
[User Selects Strategy Rebalance]
               │
               ▼
   [Validate B20 Tradability]
   • Is asset allowlisted?
   • Is circulating supply > 0?
   • Is DEX pool liquidity >= $10,000?
   • Is contract paused() === false?
               │
               ▼
     [Request Firm Quote]
   • 0x API v2 or Aerodrome Quoter
   • Pair: Token <-> USDC on Base 8453
   • Slippage bounds: 0.5% (Max: 3.0%)
               │
               ▼
   [Pre-Flight Client Simulation]
   • Local eth_call simulation
   • Verify price impact & freshness (TTL: 30s)
               │
               ▼
   [Display Full Review Modal]
   • Exact input & minimum output
   • Spender contract address verification
   • Non-custodial warning & non-US disclaimer
               │
               ▼
     [Wallet State Checks]
   • If allowance < trade size: prompt exact approve()
   • Prompt executeSwap() in user wallet
               │
               ▼
   [User Confirms in Wallet]
   (MetaMask / Coinbase Wallet signs locally)
               │
               ▼
[Receipt Verification & Balance Read-Back]
   • Validate transaction status == success
   • Re-read actual B20 balance via uiMultiplier
   • Refresh strategy allocation & drift metrics
```

---

## 5. Security & Risk Matrix

| Risk Vector | Impact | Mitigation Architecture |
|---|---|---|
| **Infinite Allowance Drain** | Critical | Default to **Exact Amount Approvals** (`approve(spender, exactAmount)`). Infinite approvals disabled. |
| **Malicious Router Injection** | Critical | Strict allowlist of approved routers (`Aerodrome Router`, `0x AllowanceHolder`, `Uniswap SwapRouter02`). |
| **Front-Running / MEV Sandwiches** | High | Tight slippage limits ($0.5\%$ default, $3.0\%$ hard cap), 180s deadline, and Base L2 sequencer FIFO ordering. |
| **Stale Quote Execution** | Medium | 30-second TTL countdown timer on quotes; automatic quote invalidation on timeout. |
| **Zero-Liquidity Reverts** | Medium | Pre-flight verification blocks assets with $< \$10,000$ pool depth. |
| **Issuer Transfer Pause** | High | Explicit `paused()` view call verification before generating quote or submitting transaction. |
| **US Regulatory Exposure** | Legal | Prominent display of ADGM non-US investor prospectus eligibility disclosures. |

---

## 6. Existing Codebase Integration Review

All existing Phase 1 through Phase 8.2 modules were reviewed for Phase 8.3 compatibility:

1. **`canonicalRegistry.ts`:**
   - *Status:* Compatible. All 435 canonical addresses, chain ID 8453 gating, and underlying ticker parsers are in place.
   - *Phase 8.3 Addition:* Export an `ACTIVE_DEX_POOLS` registry flag derived from our 50-pool scan.
2. **`b20Reader.ts`:**
   - *Status:* Compatible. Already supports `balanceOfUI()`, `uiMultiplierWad`, and `paused()`.
   - *Phase 8.3 Addition:* Add `checkAllowance(token, owner, spender)` and `getApproveCalldata()`.
3. **`priceIntelligence.ts`:**
   - *Status:* Compatible. Already tracks live DexScreener Base pool prices, liquidity depth, and official NAV feeds.
   - *Phase 8.3 Addition:* Differentiate between *indicative pool price* and *firm executable quote*.
4. **`strategyRulesEngine.ts`:**
   - *Status:* Compatible. Rule `min-dex-liquidity` ($10,000) and `max-price-gap` (3%) already flag `BLOCKED` states correctly.
5. **`rebalanceEngine.ts`:**
   - *Status:* Compatible. Rebalance items already output `BUY`, `SELL`, `HOLD`, or `BLOCKED` with explicit delta USD and shares.
   - *Phase 8.3 Addition:* Add an `"Execute Order"` bridge button next to actionable BUY/SELL rows when a wallet is connected.
6. **`LiveStrategyHub.tsx`:**
   - *Status:* Compatible. Rebalance Preview panel has full real estate to support a non-custodial Execution Drawer/Modal.

---

## 7. Recommended Implementation Roadmap (Phase 8.3.1 Onward)

* **Phase 8.3.1 — Quoting & Simulation Engine:**
  - Build `src/lib/execution/quoteEngine.ts` (queries 0x Swap API / Aerodrome router).
  - Implement `src/lib/execution/simulationEngine.ts` (performs `eth_call` pre-flight simulations).
  - Zero execution transactions; verify quoting accuracy against live DEX pools.
* **Phase 8.3.2 — Non-Custodial Approval & Swap Execution Modal:**
  - Build `ExecutionModal.tsx` in `src/components/strategies/`.
  - Implement exact allowance check & two-step approve/swap transaction flow via Wagmi.
  - Implement 30s countdown timer and slippage selector.
* **Phase 8.3.3 — Post-Execution Reconciliation & Receipt Verification:**
  - Build transaction tracker with BaseScan receipt links.
  - Automatic balance read-back and rebalance plan recalculation upon block confirmation.
* **Phase 8.3.4 — End-to-End Test Suite & Security Audit:**
  - Unit tests for quoting, simulation, allowance math, and revert handling.
  - Final regression test pass across all StockQuest modules.
