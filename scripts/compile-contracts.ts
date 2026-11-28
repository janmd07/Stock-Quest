import fs from 'fs';
import path from 'path';
import solc from 'solc';

const contractPath = path.resolve('contracts', 'StockQuestPortfolioRegistry.sol');
const source = fs.readFileSync(contractPath, 'utf8');

const input = {
  language: 'Solidity',
  sources: {
    'StockQuestPortfolioRegistry.sol': {
      content: source,
    },
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200,
    },
    outputSelection: {
      '*': {
        '*': ['abi', 'evm.bytecode'],
      },
    },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
  for (const err of output.errors) {
    console.error(err.formattedMessage);
  }
}

const contract = output.contracts['StockQuestPortfolioRegistry.sol']['StockQuestPortfolioRegistry'];
if (contract) {
  console.log('Successfully compiled StockQuestPortfolioRegistry!');
  console.log('Bytecode length:', contract.evm.bytecode.object.length);
  // Write out artifact
  const outDir = path.resolve('contracts', 'out', 'StockQuestPortfolioRegistry.sol');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(outDir, 'StockQuestPortfolioRegistry.json'),
    JSON.stringify(
      {
        abi: contract.abi,
        bytecode: { object: '0x' + contract.evm.bytecode.object },
      },
      null,
      2
    )
  );
  console.log('Wrote artifact to contracts/out/StockQuestPortfolioRegistry.sol/StockQuestPortfolioRegistry.json');
} else {
  process.exit(1);
}
