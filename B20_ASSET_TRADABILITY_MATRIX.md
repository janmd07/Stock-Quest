# B20 Asset Tradability Matrix — Base Mainnet (Chain ID: 8453)
**Phase 8.3.0: B20 Execution Infrastructure Research**  
**Verification Date:** November 27, 2026  
**Catalog Scope:** All 435 Registered Coinbase Tokenized Stock Certificates on Base Mainnet  

---

## 1. Summary Statistics & Status Classifications

* **Total Registered Certificates:** 435
* **Circulating Supply (Positive Minted Supply):** 138 (31.7%)
* **Unminted / Pre-Mint Certificates:** 297 (68.3%)
* **Active DEX Liquidity Pools Verified:** 50 (11.5%)
* **Verified Executable (Pool Liquidity $\ge \$10,000$):** **40 Assets**
* **Insufficient Liquidity ($< \$10,000$ and $> \$0$ Pool Depth):** **9 Assets**
* **Zero-Liquidity Defunct Pools ($0.00 Pool Depth):** **1 Asset** (`DJTc`)
* **Circulating But No Active Pool (Read-Only):** **88 Assets**
* **Unminted / Pre-Mint (Non-Tradable):** **297 Assets**

### Status Legend
* **`VERIFIED_EXECUTABLE`**: Positive circulating supply, verified active DEX pool with $\ge \$10,000$ depth, normal transferability on Base Mainnet, live pricing feeds verified.
* **`INSUFFICIENT_LIQUIDITY`**: Positive circulating supply and active DEX pool, but pool liquidity is under $\$10,000$, introducing severe slippage risk.
* **`NO_ACTIVE_POOL`**: Token is minted on Base Mainnet, but no active secondary market AMM pool exists.
* **`VERIFIED_READ_ONLY`**: Asset metadata and onchain balance can be read, but execution cannot take place onchain.
* **`ISSUER_RESTRICTED`**: Compliance/sanctions transfer policy restrictions enforced by issuer contracts.
* **`REGION_RESTRICTED`**: Regulatory limitations (e.g. non-US offering under ADGM prospectus).

---

## 2. Tradability Matrix for Verified Active Assets (Top 50 Pools)

| Asset | Canonical Contract Address | Active Supply | DEX Pool (Pair Address) | Venue | Buy Feasible | Sell Feasible | Status | Restrictions / Notes | Evidence Classification |
|---|---|---|---|---|:---:|:---:|---|---|---|
| **NVDAc** | `0xb20000000000000000000078ee7ce2fE4908108C` | 13,296.84 | `0xF668e219...` ($1.88M liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **GOOGLc** | `0xb2000000000000000000002D0BA3164cc74f58B7` | 6,432.18 | `0x16c70F04...` ($1.70M liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **AMZNc** | `0xb200000000000000000000d9192b6B456483C2E8` | 6,854.21 | `0x532e0F46...` ($1.55M liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SNDKc** | `0xb200000000000000000000397293Cb8cda9a10c5` | 2,156.40 | `0x2836e062...` ($1.38M liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SPCXc** | `0xb2000000000000000000007b9fcbd005511aCBd5` | 8,051.90 | `0x880dB7Dd...` ($1.06M liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Space Exploration Tech Corp; Non-US eligibility | Verified Onchain Evidence |
| **METAc** | `0xb2000000000000000000008bC8786B856E61707C` | 1,237.50 | `0xd072410f...` ($770.5K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MUc** | `0xb200000000000000000000Fd2f87532B90095211` | 890.90 | `0x41e21950...` ($566.9K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MSTRc** | `0xb2000000000000000000004884b426556b92883d` | 5,738.80 | `0x66DCd42E...` ($482.1K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **AAPLc** | `0xb200000000000000000000C2e324d24d7eEcd1fb` | 1,290.00 | `0xF5FCB9CD...` ($462.2K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MSFTc** | `0xB200000000000000000000Ab99cFa739E253872B` | 861.70 | `0x2740C0fa...` ($430.7K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **NFLXc** | `0xb20000000000000000000058B8c947e44011dFE6` | 5,208.70 | `0x67Ba8dBe...` ($312.1K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **TTWOc** | `0xB200000000000000000000f720C26062Bc3067Da` | 1,287.60 | `0x18907cAE...` ($292.7K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **ORCLc** | `0xb200000000000000000000347AFbA223D7B6b63C` | 2,617.20 | `0x62B5452E...` ($284.2K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **HIMSc** | `0xB20000000000000000000043a599976181Bcf336` | 17,923.40 | `0x41D7793F...` ($272.9K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MRNAc** | `0xB200000000000000000000e215e9B76ecBA02468` | 1,027.30 | `0x4ae37802...` ($235.0K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MRVLc** | `0xB200000000000000000000eC3c4c7395Cc609813` | 1,655.70 | `0x611ab290...` ($230.6K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **INTCc** | `0xB2000000000000000000004AFF16039bA04bdFBc` | 4,046.30 | `0x3D384288...` ($230.2K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **AVGOc** | `0xB200000000000000000000Fc737aeA6196aB5a4c` | 727.20 | `0x086A1447...` ($227.3K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **LLYc** | `0xB200000000000000000000f1a0F91e34892E4718` | 160.00 | `0x2b7ee462...` ($224.1K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **MCDc** | `0xb200000000000000000000d2f4cf2f7DEBB244BB` | 753.10 | `0x743f16eE...` ($213.3K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | ADGM Regulated; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **ANTc** | `0xb20000000000000000000016e38FD364d271Ba28` | 19,646.60 | `0x90054b84...` ($124.3K liq) | Uniswap v3 | YES | YES | **`VERIFIED_EXECUTABLE`** | Anthropic pre-IPO; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SKHYc** | `0xb200000000000000000000187f7071D6E321a7d2` | 508.80 | `0xEBC746A4...` ($59.3K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | SK Hynix; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **NIOc** | `0xb2000000000000000000002D2B5dc53c61f1bA06` | 20,760.00 | `0x484cc2CA...` ($57.9K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | NIO Inc ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **NOKc** | `0xB2000000000000000000005ac674f707E357409c` | 7,081.90 | `0xc541eAc4...` ($52.2K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Nokia ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SONYc** | `0xb200000000000000000000a26326a922FFA87f6C` | 1,828.70 | `0x26Dd2AC8...` ($51.3K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Sony ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **PDDc** | `0xB200000000000000000000c8A7223510467D8563` | 577.80 | `0x84608BE6...` ($51.0K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | PDD Holdings; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **HSAIc** | `0xb200000000000000000000f3049F4aa834b23b64` | 4,075.10 | `0xDc8D2C31...` ($50.7K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Hesai Group; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **LIc** | `0xb200000000000000000000D61eFD9F54A23ef9eB` | 4,233.10 | `0xD71b2D9c...` ($50.7K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Li Auto; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SEc** | `0xB2000000000000000000003088798F6d0722AaAC` | 735.60 | `0x0274e507...` ($50.5K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Sea Limited; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **INFYc** | `0xb200000000000000000000F6b0417af5F52341FC` | 3,854.60 | `0x356cC16F...` ($50.5K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Infosys ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **SAPc** | `0xb200000000000000000000da6F64c306234127E0` | 217.70 | `0x21313A06...` ($45.9K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | SAP SE ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **BILIc** | `0xb200000000000000000000ca7C6D1438e7245eb6` | 3,917.10 | `0x32A3cE6C...` ($45.6K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Bilibili; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **ULc** | `0xB200000000000000000000349ef3Aa93a0897476` | 762.30 | `0x013FCB94...` ($45.5K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Unilever Plc; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **TSLAc** | `0xb2000000000000000000001e800a7f5189430cD0` | 110.40 | `0x342af3dc...` ($42.8K liq) | Uniswap v3 | YES | YES | **`VERIFIED_EXECUTABLE`** | Tesla Inc; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **WRDc** | `0xb200000000000000000000e88EFe88D8aDE3f0dA` | 13,344.50 | `0xbc440AFf...` ($40.7K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | WeRide; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **BIDUc** | `0xb200000000000000000000d2b7D9aeE52F6C6BEf` | 652.40 | `0xD47b8F13...` ($40.6K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Baidu ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **VALEc** | `0xB20000000000000000000063376b142C0764B489` | 3,941.60 | `0x0F48336b...` ($40.5K liq) | Aerodrome | YES | YES | **`VERIFIED_EXECUTABLE`** | Vale ADR; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **AMDc** | `0xB2000000000000000000000d8Ce462E99ee7A47B` | 1,336.61 | `0x121d6f07...` ($22.3K liq) | Uniswap v3 | YES | YES | **`VERIFIED_EXECUTABLE`** | AMD; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **PLTRc** | `0xb2000000000000000000007d16372840dF4dAbbe` | 61.40 | `0xe680f5cf...` ($10.3K liq) | Uniswap v3 | YES | YES | **`VERIFIED_EXECUTABLE`** | Palantir; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **CRCLc** | `0xB20000000000000000000019f6E7C675b73C2e4D` | 206.40 | `0xb2dac3cc...` ($10.3K liq) | Uniswap v3 | YES | YES | **`VERIFIED_EXECUTABLE`** | Circle Pre-IPO; USDC quote; Non-US eligibility | Verified Onchain Evidence |
| **LITEc** | `0xB200000000000000000000eDA6C2c6F11E0F838f` | 16.40 | `0x16B8228c...` ($8.4K liq) | Aerodrome | NO | YES (Small) | **`INSUFFICIENT_LIQUIDITY`** | Pool depth $< \$10\text{k}$; high slippage on BUY | Verified Onchain Evidence |
| **KOc** | `0xb200000000000000000000ffef181DB6dC5ed6A3` | 61.40 | `0x59C7a81E...` ($5.9K liq) | Aerodrome | NO | YES (Small) | **`INSUFFICIENT_LIQUIDITY`** | Pool depth $< \$10\text{k}$; high slippage on BUY | Verified Onchain Evidence |
| **AAOIc** | `0xb200000000000000000000cf36D05963A3E2205c` | 38.20 | `0xfb35D418...` ($1.5K liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Severe slippage; pool depth $< \$2\text{k}$ | Verified Onchain Evidence |
| **PYPLc** | `0xb200000000000000000000450ad3abE5d4846c6E` | 5.90 | `0x0FBF7596...` ($340 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Impaired liquidity; trade execution blocked | Verified Onchain Evidence |
| **UBERc** | `0xb200000000000000000000cAE20cb1446462e24c` | 4.60 | `0x10658504...` ($312 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Impaired liquidity; trade execution blocked | Verified Onchain Evidence |
| **SNOWc** | `0xB2000000000000000000004AcDC9A922FCfBCc7f` | 1.00 | `0x20812d6c...` ($301 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Impaired liquidity; trade execution blocked | Verified Onchain Evidence |
| **CRWVc** | `0xB200000000000000000000F111184A74720787E6` | 3.00 | `0x4D942B42...` ($139 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Impaired liquidity; trade execution blocked | Verified Onchain Evidence |
| **DUOLc** | `0xb200000000000000000000A613D12dEAfBBb1Db7` | 0.07 | `0x57828A9a...` ($9 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Micro-pool; trade execution blocked | Verified Onchain Evidence |
| **ASTSc** | `0xB200000000000000000000B1a29cF17A1819288a` | 0.25 | `0x32E1a7f7...` ($5 liq) | Aerodrome | NO | NO | **`INSUFFICIENT_LIQUIDITY`** | Micro-pool; trade execution blocked | Verified Onchain Evidence |
| **DJTc** | `0xb200000000000000000000428E3a3eebBb20692B` | 0.00 | `0xcb766b10...` ($0 liq) | Uniswap v3 | NO | NO | **`NO_ACTIVE_POOL`** | 0 liquidity; defunct pool | Verified Onchain Evidence |

---

## 3. Representative Sample of Circulating Assets Without Active Pools (88 Total)

These assets have positive circulating tokens on Base Mainnet, but **NO active DEX liquidity pools** currently exist. They are classified as **`VERIFIED_READ_ONLY`** and **`NO_ACTIVE_POOL`**.

| Asset | Canonical Contract Address | Active Supply | Status | Feasible Execution Mode |
|---|---|---|---|---|
| **RKTc** | `0xb200000000000000000000000D3176ee4af1102d` | 140.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **LYFTc** | `0xB20000000000000000000005717Baa337022c782` | 120.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **APPc** | `0xb20000000000000000000006f910a0e7BBD3c168` | 66.01 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **KSSc** | `0xB200000000000000000000105A1f43ff3605C5De` | 90.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **BEc** | `0xb20000000000000000000016f9dfe862feBA122b` | 1,630.98 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **PFEc** | `0xb200000000000000000000302E8a834F6aBcfa6B` | 3,120.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **SANc** | `0xb200000000000000000000858f79E82562132F23` | 2,500.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |
| **WBDc** | `0xb200000000000000000000a6e3cb27f8A6136B40` | 850.00 | **`NO_ACTIVE_POOL`** | Read-Only holdings; OTC / Primary Redemption only |

---

## 4. Unminted / Pre-Mint Certificates (297 Total)

All 297 certificates with `totalSupply == 0` (e.g. `FUNc`, `ZCc`, `DOCUc`, `ROKUc`, `COINc`, etc.) are classified as **`VERIFIED_READ_ONLY`** / **`NO_ACTIVE_POOL`**. Execution must remain **strictly blocked** across all UI and strategy rebalance engines.
