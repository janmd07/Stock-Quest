/**
 * Deploy StockQuestPortfolioRegistry to Base Sepolia (Primary Network)
 * Chain ID: 84532
 * Native Currency: ETH
 * Explorer: https://sepolia-explorer.base.org/
 */

import fs from 'fs'
import path from 'path'
import {
  createPublicClient,
  createWalletClient,
  http,
  formatEther,
} from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { BASE_SEPOLIA_CONFIG, viemBaseSepolia } from '../src/lib/web3/networks'
import { STOCK_QUEST_PORTFOLIO_REGISTRY_ABI } from '../src/lib/web3/contracts'

/**
 * Safely loads .env file if environment variables are not already populated.
 * Does not expose or print any values.
 */
function loadEnvSafely() {
  const envPath = path.resolve('.env')
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8')
      for (const line of content.split('\n')) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const eqIdx = trimmed.indexOf('=')
        if (eqIdx <= 0) continue
        const key = trimmed.slice(0, eqIdx).trim()
        let val = trimmed.slice(eqIdx + 1).trim()
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1)
        }
        if (!process.env[key]) {
          process.env[key] = val
        }
      }
    } catch {
      // Ignore read errors
    }
  }
}

async function deployBaseSepolia() {
  loadEnvSafely()

  console.log('=====================================================')
  console.log('StockQuest — Base Sepolia Contract Deployment')
  console.log('Target Network: Base Sepolia (Primary Testnet)')
  console.log(`Expected Chain ID: ${BASE_SEPOLIA_CONFIG.chainId} (${BASE_SEPOLIA_CONFIG.hexChainId})`)
  console.log(`RPC Endpoint: ${BASE_SEPOLIA_CONFIG.rpcUrl}`)
  console.log(`Explorer: ${BASE_SEPOLIA_CONFIG.blockExplorers.default.url}`)
  console.log('=====================================================')

  const publicClient = createPublicClient({
    chain: viemBaseSepolia,
    transport: http(BASE_SEPOLIA_CONFIG.rpcUrl),
  })

  // 1. Verify Chain ID
  const chainId = await publicClient.getChainId()
  console.log(`Connected RPC Chain ID: ${chainId}`)
  if (chainId !== BASE_SEPOLIA_CONFIG.chainId) {
    console.error(`[ABORT] Chain ID mismatch! Connected to ${chainId}, expected ${BASE_SEPOLIA_CONFIG.chainId}`)
    process.exit(1)
  }

  // 2. Prevent Accidental Redeployment
  const deploymentsDir = path.resolve('deployments')
  const deploymentRecordPath = path.join(deploymentsDir, 'base-sepolia.json')
  const isForceRedeploy = process.env.FORCE_REDEPLOY === 'true' || process.argv.includes('--force-redeploy')

  if (fs.existsSync(deploymentRecordPath)) {
    try {
      const existingRecord = JSON.parse(fs.readFileSync(deploymentRecordPath, 'utf8'))
      if (existingRecord.contractAddress && existingRecord.chainId === BASE_SEPOLIA_CONFIG.chainId) {
        // Verify bytecode onchain
        const existingBytecode = await publicClient.getBytecode({ address: existingRecord.contractAddress })
        if (existingBytecode && existingBytecode !== '0x') {
          if (!isForceRedeploy) {
            console.log('\n=====================================================')
            console.log('[ACTIVE DEPLOYMENT DETECTED]')
            console.log(`An active StockQuestPortfolioRegistry is already deployed and live on Base Sepolia:`)
            console.log(`  Contract Address : ${existingRecord.contractAddress}`)
            console.log(`  Deployed At      : ${existingRecord.deployedAt}`)
            console.log(`  Transaction Hash : ${existingRecord.txHash}`)
            console.log(`  Block Number     : ${existingRecord.blockNumber}`)
            console.log(`  Explorer Link    : ${BASE_SEPOLIA_CONFIG.blockExplorers.default.url}/address/${existingRecord.contractAddress}`)
            console.log('=====================================================')
            console.log('Accidental redeployment prevented. If you genuinely need to redeploy, set FORCE_REDEPLOY=true or pass --force-redeploy.')
            console.log('To activate this existing deployment in the frontend, set:')
            console.log(`  VITE_BASE_SEPOLIA_REGISTRY_ADDRESS="${existingRecord.contractAddress}" in your .env file.\n`)
            process.exit(0)
          } else {
            console.warn('\n[OVERRIDE WARNING] FORCE_REDEPLOY detected. Archiving previous deployment record...')
            const archiveDir = path.join(deploymentsDir, 'archive')
            if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true })
            const archiveTimestamp = (existingRecord.deployedAt || new Date().toISOString()).replace(/[:.]/g, '-')
            const archivePath = path.join(archiveDir, `base-sepolia-${archiveTimestamp}.json`)
            fs.writeFileSync(archivePath, JSON.stringify(existingRecord, null, 2))
            console.log(`Archived previous record to: ${path.relative(process.cwd(), archivePath)}`)
          }
        }
      }
    } catch (e) {
      console.warn('[NOTICE] Could not parse existing deployment record; proceeding with caution.')
    }
  }

  // 3. Load & Validate Deployer Private Key
  const privateKey = process.env.BASE_SEPOLIA_PRIVATE_KEY || process.env.DEPLOYER_PRIVATE_KEY

  if (!privateKey || privateKey.trim() === '' || privateKey.includes('YOUR_')) {
    console.error('\n[PREREQUISITE BLOCKED] Missing Deployer Private Key:')
    console.error('1. Set BASE_SEPOLIA_PRIVATE_KEY in your environment or .env file.')
    console.error('2. Ensure your account is funded with Base Sepolia testnet ETH from https://faucets.chain.link/base-sepolia')
    console.error('3. Re-run: npm run deploy:base-sepolia\n')
    process.exit(1)
  }

  // Format key safely without printing or logging secret
  const formattedKey = (privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`) as `0x${string}`
  const account = privateKeyToAccount(formattedKey)
  console.log(`Deployer Address: ${account.address}`)

  const expectedDeployer = process.env.EXPECTED_DEPLOYER_ADDRESS || '0xf85085b73a4Ec4efE895B532Fe1560a06ff0d179'
  if (expectedDeployer && account.address.toLowerCase() !== expectedDeployer.toLowerCase()) {
    console.error(`\n[ABORT] Deployer address mismatch!`)
    console.error(`Derived:  ${account.address}`)
    console.error(`Expected: ${expectedDeployer}`)
    process.exit(1)
  }

  // 4. Check Deployer Balance
  const balance = await publicClient.getBalance({ address: account.address })
  console.log(`Deployer Gas Balance: ${formatEther(balance)} ETH`)
  if (balance === 0n) {
    console.error('\n[PREREQUISITE BLOCKED] Insufficient Testnet Gas:')
    console.error(`Deployer ${account.address} has 0 ETH on Base Sepolia.`)
    console.error('Obtain free testnet ETH at: https://faucets.chain.link/base-sepolia or https://learnweb3.io/faucets/base_sepolia\n')
    process.exit(1)
  }

  // 5. Load Compiled Artifact
  const artifactPath = path.resolve('contracts', 'out', 'StockQuestPortfolioRegistry.sol', 'StockQuestPortfolioRegistry.json')
  if (!fs.existsSync(artifactPath)) {
    console.error('[ERROR] Compiled artifact not found at contracts/out. Run: npx tsx scripts/compile-contracts.ts')
    process.exit(1)
  }
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'))
  const bytecode = artifact.bytecode.object as `0x${string}`

  // 6. Deploy Contract
  const walletClient = createWalletClient({
    account,
    chain: viemBaseSepolia,
    transport: http(BASE_SEPOLIA_CONFIG.rpcUrl),
  })

  console.log('\nSubmitting deployment transaction to Base Sepolia...')
  const txHash = await walletClient.deployContract({
    abi: STOCK_QUEST_PORTFOLIO_REGISTRY_ABI,
    bytecode,
  })

  console.log(`Transaction submitted! Hash: ${txHash}`)
  console.log(`Explorer URL: ${BASE_SEPOLIA_CONFIG.blockExplorers.default.url}/tx/${txHash}`)
  console.log('Waiting for receipt confirmation on Base Sepolia...')

  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash })
  const deployedAddress = receipt.contractAddress

  if (!deployedAddress) {
    console.error('[ERROR] Deployment receipt did not return a contract address.')
    process.exit(1)
  }

  // Post-deployment bytecode & chain ID verification
  console.log('Verifying deployed contract bytecode on Base Sepolia...')
  const deployedBytecode = await publicClient.getBytecode({ address: deployedAddress })
  if (!deployedBytecode || deployedBytecode === '0x') {
    console.error(`[ERROR] Deployment verification failed: zero bytecode at ${deployedAddress}`)
    process.exit(1)
  }
  console.log(`Bytecode verified successfully (${deployedBytecode.length} bytes)`)

  const postDeployChainId = await publicClient.getChainId()
  if (postDeployChainId !== BASE_SEPOLIA_CONFIG.chainId) {
    console.error(`[ERROR] Chain ID verification mismatch: ${postDeployChainId} !== ${BASE_SEPOLIA_CONFIG.chainId}`)
    process.exit(1)
  }

  console.log('\n=====================================================')
  console.log('DEPLOYMENT SUCCESSFUL!')
  console.log(`Contract: StockQuestPortfolioRegistry`)
  console.log(`Network: Base Sepolia (Chain ID: ${BASE_SEPOLIA_CONFIG.chainId})`)
  console.log(`Deployed Address: ${deployedAddress}`)
  console.log(`Transaction Hash: ${txHash}`)
  console.log(`Block Number: ${receipt.blockNumber}`)
  console.log(`Explorer Link: ${BASE_SEPOLIA_CONFIG.blockExplorers.default.url}/address/${deployedAddress}`)
  console.log('=====================================================')

  // Save deployment record
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir, { recursive: true })
  fs.writeFileSync(
    deploymentRecordPath,
    JSON.stringify(
      {
        network: 'Base Sepolia',
        chainId: BASE_SEPOLIA_CONFIG.chainId,
        contractAddress: deployedAddress,
        deployer: account.address,
        txHash,
        blockNumber: Number(receipt.blockNumber),
        deployedAt: new Date().toISOString(),
        explorerUrl: `${BASE_SEPOLIA_CONFIG.blockExplorers.default.url}/address/${deployedAddress}`,
      },
      null,
      2
    )
  )
  console.log('Saved deployment record to deployments/base-sepolia.json')
  console.log('\nNext Step:')
  console.log(`Add to your .env file: VITE_BASE_SEPOLIA_REGISTRY_ADDRESS="${deployedAddress}"`)
}

deployBaseSepolia().catch((err) => {
  console.error('\nDeployment failed:', err.message || err)
  process.exit(1)
})
