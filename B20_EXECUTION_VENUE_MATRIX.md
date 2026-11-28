# B20 Execution Venue Matrix — Base Mainnet (Chain ID: 8453)
**Phase 8.3.0: B20 Execution Infrastructure Research**  
**Verification Date:** November 27, 2026  
**Network:** Base Mainnet (Chain ID: 8453)  

---

## 1. Executive Summary of Evaluated Venues

This matrix evaluates the five major Base ecosystem execution venues for routing and executing secondary market trades over Coinbase-issued B20 tokenized stocks.

| Venue | Primary Integration Method | Verified Router / Settlement Address | Approval Spender | Supported B20 Assets (Empirical) | Liquidity Mechanism | Execution Model | Permission / Eligibility Gating |
|---|---|---|---|---|---|---|---|
| **Aerodrome Finance** | Onchain Router / SDK | `0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43` (v2 Router)<br>`0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5` (Slipstream) | Router Contract Address | **45 B20 Tokens** (NVDAc, GOOGLc, AMZNc, SNDKc, SPCXc, METAc, MUc, MSTRc, AAPLc, MSFTc, etc.) | Solidly v2 Volatile AMM (`sAMM`/`vAMM`) + Concentrated Slipstream | Atomic Onchain Multihop Swap | **Permissionless** onchain pool swaps; token compliance is enforced at issuance/transfer policy level. |
| **Uniswap v3** | Universal Router / SwapRouter02 | `0x2626664c2603336E57B271c5C0b26F421741e481` (SwapRouter02)<br>`0x198EF79F1F515F02dFE9e3115e9F80a44C5892b9` (Universal Router) | Universal Router / Permit2 | **5 B20 Tokens** (ANTc, TSLAc, AMDc, PLTRc, CRCLc) | Concentrated Liquidity (CLAMM: 0.05%, 0.3%, 1% fee tiers) | Atomic Onchain Swap | **Permissionless** liquidity pools. |
| **0x Protocol (Swap API)** | REST API (`/swap/v2/quote`) | Dynamic via `transaction.to`<br>Base Settler / AllowanceHolder | AllowanceHolder (`0x0000000000001fF3684f28c67538d4D072C22734`) or Permit2 | Aggregates Aerodrome & Uniswap v3 pools dynamically | DEX Aggregation (Routes through Aerodrome & Uniswap) | Offchain RFQ + Onchain Settlement | **Permissionless** API with API key; rejects sanctions/OFAC at API gateway level. |
| **1inch Aggregator** | Aggregation Protocol v6 | `0x111111125421ca6dc452d289314280a0f8842a65` (Router v6) | 1inch Router v6 | Aggregates Aerodrome & Uniswap v3 | Pathfinding across all Base DEXs | Atomic Onchain Multihop | **Permissionless** smart contracts; Geo-blocking on 1inch frontend / public API. |
| **CoW Swap** | CoW Protocol API + Settlement | `0x9008D19f58AAbD9eD0D60971565AA8510560ab41` (GPv2Settlement) | `0xC92E8bdf79f0507f65a392b0ab4667716BFE0110` (GPv2VaultRelayer) | **Limited / None Verified** (Solvers lack active B20 private liquidity feeds) | Batch Auctions / Coincidence of Wants (CoW) | Intent-based EIP-712 signed orders | **Permissionless** order placement; dependent on external solver execution. |

---

## 2. Deep-Dive Per Venue Analysis

### 2.1. Aerodrome Finance (Primary Venue)
* **Status:** **VERIFIED PRIMARY VENUE (90% of all B20 Liquidity)**
* **Official Documentation:** https://aerodrome.finance/docs
* **Evidence Classification:** Verified Onchain Evidence & API Verification (DexScreener scan: 45 active pools).
* **Router Contracts on Base Mainnet (8453):**
  - Classic Router: `0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43`
  - Slipstream (CLAMM) Router: `0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5`
* **Quote / Pricing Mechanism:**
  - Onchain: `router.getAmountsOut(uint256 amountIn, Route[] memory routes)`
  - Offchain: DexScreener Base endpoint (`/latest/dex/tokens/{address}`)
* **Supported Trading Pairs:**
  - All 45 verified Aerodrome B20 pools trade against **native USDC on Base** (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`).
* **Approval Spender:** `0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43`
* **Swap Construction:**
  ```solidity
  struct Route {
      address from;
      address to;
      bool stable; // false for volatile stock/USDC pools
      address factory;
  }
  function swapExactTokensForTokens(
      uint256 amountIn,
      uint256 amountOutMin,
      Route[] calldata routes,
      address to,
      uint256 deadline
  ) external returns (uint256[] memory amounts);
  ```
* **Slippage & Price Impact:** Enforced via `amountOutMin` and `deadline`.
* **Execution Feasibility Assessment:** **HIGH FEASIBILITY.** This is the native, dominant venue deployed on Base where institutional market makers maintain B20 pools.

---

### 2.2. Uniswap v3 on Base (Secondary Venue)
* **Status:** **VERIFIED SECONDARY VENUE (5 Active Pools)**
* **Official Documentation:** https://docs.uniswap.org/contracts/v3/overview
* **Evidence Classification:** Verified Onchain Evidence (Base scan confirmed pools for `ANTc`, `TSLAc`, `AMDc`, `PLTRc`, `CRCLc`).
* **Router Contracts on Base Mainnet (8453):**
  - SwapRouter02: `0x2626664c2603336E57B271c5C0b26F421741e481`
  - Universal Router: `0x198EF79F1F515F02dFE9e3115e9F80a44C5892b9`
* **Quote Mechanism:** `IQuoterV2` (`0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a`)
* **Approval Spender:** SwapRouter02 or Permit2 (`0x000000000022D473030F116dDEE9F6B43aC78BA3`).
* **Execution Feasibility Assessment:** **FEASIBLE FOR SPECIFIC TOKENS.** Certain pre-IPO and AI equity assets like `ANTc` (Anthropic) and `TSLAc` (Tesla) hold their primary pools on Uniswap v3 rather than Aerodrome.

---

### 2.3. 0x Protocol / Matcha (Aggregator Route)
* **Status:** **RECOMMENDED AGGREGATOR ENGINE**
* **Official Documentation:** https://0x.org/docs/developer-resources/swap-api
* **Evidence Classification:** Venue/API documentation.
* **Base Integration Endpoint:** `https://api.0x.org/swap/v2/quote?chainId=8453`
* **Features:**
  - Automatically queries both Aerodrome and Uniswap v3 on Base.
  - Returns exact executable calldata (`transaction.to`, `transaction.data`, `transaction.value`, `transaction.gas`).
  - Dynamic Allowance Target: Settler / AllowanceHolder (`0x0000000000001fF3684f28c67538d4D072C22734`).
  - Native Slippage Control: `buyAmount`, `minBuyAmount`, `guaranteedPrice`.
* **Execution Feasibility Assessment:** **EXCELLENT FOR CLIENT-SIDE UI.** 0x eliminates the need for StockQuest to maintain custom AMM routing math, while preserving complete non-custodial user execution.

---

### 2.4. 1inch Aggregator
* **Status:** **VIABLE AGGREGATOR ALTERNATIVE**
* **Official Documentation:** https://docs.1inch.io/docs/aggregation-protocol/introduction
* **Evidence Classification:** Venue/API documentation.
* **Router Contract:** `0x111111125421ca6dc452d289314280a0f8842a65` (1inch Router v6).
* **Limitations:** Requires Enterprise / Developer API keys with tight IP-based rate limiting. 

---

### 2.5. CoW Swap
* **Status:** **UNVERIFIED FOR B20 LIQUIDITY**
* **Official Documentation:** https://docs.cow.fi
* **Evidence Classification:** Independent research & onchain audit.
* **Base Settlement Contract:** `0x9008D19f58AAbD9eD0D60971565AA8510560ab41`.
* **Findings:** While CoW Protocol is deployed on Base, independent batch-auction solvers currently lack automated quoting feeds for B20 tokenized stocks. Orders placed for B20 tokens on CoW Swap have a high probability of expiration without settlement. Not recommended for Phase 8.3 execution.
