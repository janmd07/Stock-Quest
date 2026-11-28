# Non-Custodial B20 Execution Security Architecture
**Phase 8.3.0: B20 Execution Infrastructure Research**  
**Verification Date:** November 27, 2026  
**Target Chain:** Base Mainnet (Chain ID: 8453)  

---

## 1. Core Principles

1. **Strictly Non-Custodial:** The StockQuest application never requests, stores, touches, or transmits private keys, mnemonics, or pre-signed raw transactions.
2. **Deterministic Allowlisting:** Trades and approvals are restricted exclusively to canonical Base Mainnet addresses verified against the official Coinbase B20 catalog.
3. **Explicit User Consent:** Every state-mutating transaction (approval or swap) requires explicit review of exact numbers, output estimates, slippage bounds, and wallet confirmation.
4. **Zero Unlimited Approvals:** Allowances are restricted to the exact required trade size (with optional user-specified custom limits) to prevent allowance drain exploits.

---

## 2. Token Approval Safety & Allowance Architecture

### 2.1. Exact Spender Verification
In standard Web3 trading, malicious frontends or spoofed routers often trick users into approving rogue contracts.
StockQuest enforces a strict **Router Spender Allowlist**:
* **Aerodrome Router v2:** `0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43`
* **Aerodrome Slipstream Router:** `0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5`
* **Uniswap v3 SwapRouter02:** `0x2626664c2603336E57B271c5C0b26F421741e481`
* **0x AllowanceHolder:** `0x0000000000001fF3684f28c67538d4D072C22734`
* **Base Native USDC:** `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

> Any quote or transaction whose `to` or `spender` address is not present in this hardcoded, checksum-validated set is immediately **BLOCKED** and rejected by the client-side safety guard.

### 2.2. Exact Amount Approvals vs. Infinite Approvals
* Default behavior: `approve(spender, exactAmountRequired)`
* The UI displays a toggle:
  - *Option A (Default):* **Exact Trade Amount** (e.g. approve exactly $500.00 USDC).
  - *Option B (Advanced):* **Custom Cap** (user sets a temporary allowance ceiling).
  - *Prohibited:* Blind `type(uint256).max` infinite approvals are disabled by default to eliminate persistent attack surface.

---

## 3. Quote Integrity & Price Protection

### 3.1. Slippage Limits & Bound Enforcement
* Default max slippage: **0.50%** for liquid pairs ($> \$100\text{k}$ pool depth), **1.00%** for secondary pairs.
* User-configurable slippage ceiling with a hard safety cap at **3.00%**. Trades exceeding 3.00% slippage are classified as `BLOCKED`.
* Execution math:
  $$\text{amountOutMin} = \text{quotedAmountOut} \times (1 - \text{slippagePercentage})$$
  $$\text{deadline} = \text{block.timestamp} + 180\text{ seconds}$$

### 3.2. Quote Freshness & Stale Rejection
* Quotes are marked with an on-screen visual countdown timer (max **30 seconds TTL**).
* If block latency or user hesitation exceeds 30 seconds:
  1. The executable transaction is invalidated.
  2. The confirmation button is disabled.
  3. A fresh quote is automatically fetched and re-verified.

### 3.3. Distinction of Price Concepts
The UI must prevent user deception by explicitly segregating:
1. **Indicative Reference Price (NAV):** Issuer benchmark valuation published by Coinbase or oracles (e.g. $154.50). *Never executable directly on AMMs.*
2. **Live AMM Pool Price:** Spot ratio in the Aerodrome pool ($x \times y = k$).
3. **Executable Quote:** Firm quote from router API factoring in size-dependent price impact.
4. **Estimated Output:** Expected tokens received after fees.
5. **Minimum Guaranteed Output:** Floor tokens received under worst-case max slippage before onchain revert.
6. **Actual Executed Output:** Final balance delta extracted from the mined transaction receipt logs.

---

## 4. Pre-Flight Transaction Simulation

Before asking the user to sign any transaction in their wallet (e.g. MetaMask / Coinbase Wallet):
1. **Local `eth_call` Simulation:** Execute the exact calldata locally via `publicClient.call({ to, data, value, account })`.
2. **Failure Detection:** If the simulation reverts (e.g. due to `EXPIRED`, `INSUFFICIENT_OUTPUT_AMOUNT`, or `TRANSFER_FAILED`), the UI blocks submission and renders the exact decoded revert string.
3. **Gas Estimation:** Validate that required gas units do not exceed rational thresholds ($< 350,000$ gas for Base multihop swaps).

---

## 5. B20 Transfer Policy & Regulatory Verification

### 5.1. ADGM Central Securities Depositary (CSD) Policy
Coinbase B20 tokens represent beneficial ownership registered with Onchain Marketplace Ltd under ADGM digital securities regulations:
* B20 smart contracts implement `paused()` and transfer validation hooks.
* Before constructing a BUY or SELL, StockQuest queries:
  ```typescript
  const isPaused = await publicClient.readContract({
    address: tokenAddress,
    abi: B20_ABI,
    functionName: 'paused'
  });
  if (isPaused) {
    throw new ExecutionBlockedError('Asset transfers are currently paused by the issuer.');
  }
  ```
* **Regional Disclaimers:** Public trading interface must display non-US investor notices indicating that tokenized securities are intended for eligible non-US persons under ADGM prospectus disclosures.

---

## 6. Post-Execution Balance Read-Back & State Reconciliation

When a swap transaction is mined:
1. Extract `TransactionReceipt` from Base Mainnet.
2. Verify `receipt.status === 'success'`.
3. Parse `Transfer` event logs to identify exact received tokens.
4. Trigger `readWalletB20Holding()` using `uiMultiplier` and token decimals to refresh wallet state.
5. Recompute strategy analytics and portfolio drift against new balances.
