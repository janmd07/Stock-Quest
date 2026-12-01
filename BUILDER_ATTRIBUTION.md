# StockQuest — Base Builder Code Attribution (ERC-8021)

## 1. Official Builder Identity

- **Application:** StockQuest
- **Builder Code:** `bc_1c8q8gk3`
- **Network Scope:** Base Mainnet (`8453`), Base Sepolia Testnet (`84532`)
- **Standard:** ERC-8021 Transaction Attribution (Canonical Registry Schema `0`)
- **Attribution Library:** `ox/erc8021` (`Attribution.toDataSuffix`)

### Generated ERC-8021 Data Suffix

Generated directly via:

```ts
import { Attribution } from 'ox/erc8021'

export const BASE_BUILDER_DATA_SUFFIX = Attribution.toDataSuffix({
  codes: ['bc_1c8q8gk3'],
})
```

Exact encoded hex output:

```text
0x62635f3163387138676b330b0080218021802180218021802180218021
```

Byte breakdown:
- `62635f3163387138676b33` — ASCII bytes for `bc_1c8q8gk3` (11 bytes)
- `0b` — Code length (`11`)
- `00` — Schema ID (`0` = Canonical Registry)
- `80218021802180218021802180218021` — 16-byte ERC-8021 attribution marker

---

## 2. Centralized Attribution Module

All attribution logic lives in [`src/lib/web3/attribution.ts`](src/lib/web3/attribution.ts):

- `BUILDER_CODE` — Constant `'bc_1c8q8gk3'`
- `BASE_BUILDER_DATA_SUFFIX` — Validated ERC-8021 suffix hex generated via `ox/erc8021`
- `isBaseAttributionChain(chainId)` — Returns `true` strictly for Base Mainnet (`8453`) and Base Sepolia (`84532`)
- `getBaseBuilderDataSuffix(chainId)` — Returns `BASE_BUILDER_DATA_SUFFIX` on Base networks, or `undefined` on non-Base chains (including Arc Testnet `5042002`)
- `hasBuilderAttribution(data)` — Detects existing ERC-8021 suffix metadata to prevent duplicate appending
- `appendBuilderAttribution(data, chainId)` — Safely appends the suffix to raw ABI calldata on Base chains without altering function selectors, arguments, or values
- `stripBuilderAttribution(data)` — Strips pre-appended suffix bytes before forwarding to Viem/Wagmi `sendTransaction` (which concatenates `dataSuffix` internally)
- `withBaseBuilderWriteParams(params, chainId)` — Attaches `dataSuffix` to Wagmi/Viem write parameters on Base networks
- `toAttributedSendTransactionParams(tx, chainId)` — Normalizes pre-built `ConstructedTransaction` payloads for `useSendTransaction` / `sendTransactionAsync` with single `dataSuffix` attachment
- `getSendCallsAttributionCapabilities(chainId)` — Produces EIP-5792 `{ dataSuffix: { value, optional: true } }` capability objects for `useSendCalls`
- `applyAttributionToRawTransaction(tx, chainId)` — Attaches attribution to raw `eth_sendTransaction` payloads (never `eth_call`)

---

## 3. Integrated Transaction Paths

| Transaction Path | Location | Integration Method | Network Guard |
| :--- | :--- | :--- | :--- |
| Portfolio Registry `registerPortfolio` | `src/components/portfolio/SaveOnchainModal.tsx` | Wagmi `writeContractAsync` receives `dataSuffix` via `getBaseBuilderDataSuffix(targetNetwork.chainId)` | Base Sepolia (`84532`) only; omitted on Arc Testnet (`5042002`) |
| Portfolio Registry `updatePortfolio` | `src/components/portfolio/SaveOnchainModal.tsx` | Wagmi `writeContractAsync` receives `dataSuffix` via `getBaseBuilderDataSuffix(targetNetwork.chainId)` | Base Sepolia (`84532`) only; omitted on Arc Testnet (`5042002`) |
| ERC-20 Exact `approve` Builder | `src/lib/execution/transactionBuilder.ts` | `appendBuilderAttribution` applied to `encodeFunctionData` output | Base (`84532` / `8453`); Mainnet writes remain policy-blocked in Phase 8.3.2 |
| Aerodrome BUY Swap Builder (`swapExactTokensForTokens`) | `src/lib/execution/transactionBuilder.ts` | `appendBuilderAttribution` applied to `encodeFunctionData` output | Base (`84532` / `8453`); Mainnet writes remain policy-blocked in Phase 8.3.2 |
| Aerodrome SELL Swap Builder (`swapExactTokensForTokens`) | `src/lib/execution/transactionBuilder.ts` | `appendBuilderAttribution` applied to `encodeFunctionData` output | Base (`84532` / `8453`); Mainnet writes remain policy-blocked in Phase 8.3.2 |
| Execution Center Approval & Swap Dispatch | `src/components/execution/ExecutionCenter.tsx` | Wagmi `useSendTransaction` (`sendTransactionAsync`) receives `toAttributedSendTransactionParams(...)` with `dataSuffix` | Preserves Mainnet write lock and Sepolia pool availability check |

### Read-Only & Non-Base Isolation
- **Arc Testnet (`5042002`):** Completely excluded by `isBaseAttributionChain`. Zero Base attribution bytes are attached to Arc Testnet transactions.
- **Read-Only RPC Calls (`eth_call` / `readContract`):** `src/lib/execution/simulationEngine.ts`, `src/lib/baseStocks/b20Reader.ts`, `src/lib/execution/walletChainManager.ts`, and pre-flight contract reads in `SaveOnchainModal.tsx` do not attach attribution.

---

## 4. Verification Instructions

### Automated Verification
Run the attribution verification suite:

```bash
npm run test:attribution
```

### Verify Attribution in BaseScan Transaction Input Data
1. Open the confirmed transaction on **BaseScan** (`https://basescan.org/tx/<TX_HASH>` or `https://sepolia.basescan.org/tx/<TX_HASH>`).
2. Expand **More Details** $\rightarrow$ **Input Data** $\rightarrow$ **View Input As: Original** (raw hex).
3. Inspect the trailing bytes of the hex input data. Every StockQuest Base transaction ends with:
   ```text
   62635f3163387138676b330b0080218021802180218021802180218021
   ```
4. Note that **View Input As: Default View** decodes function parameters cleanly while ignoring trailing ERC-8021 attribution bytes.

### Verify Using the Base Builder Code Validation Tool
1. Copy the confirmed Base Mainnet or Base Sepolia transaction hash.
2. Open the **Base Builder Code Validation** utility in the Base Build Dashboard (`https://www.base.dev`).
3. Paste the transaction hash and select the network (`Base` or `Base Sepolia`).
4. Confirm the validator parses:
   - **Schema ID:** `0`
   - **Builder Code:** `bc_1c8q8gk3`
   - **ERC-8021 Marker:** Valid (`0x8021...8021`)
