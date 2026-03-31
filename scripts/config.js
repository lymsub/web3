import dotenv from 'dotenv';
dotenv.config();

export const config = {
  feishu: {
    appId: process.env.FEISHU_APP_ID,
    appSecret: process.env.FEISHU_APP_SECRET,
    encryptKey: process.env.FEISHU_ENCRYPT_KEY,
    verificationToken: process.env.FEISHU_VERIFICATION_TOKEN,
  },
  ethereum: {
    rpcUrl: process.env.ETHEREUM_RPC_URL || 'https://sepolia.infura.io/v3/',
    privateKey: process.env.PRIVATE_KEY,
    chainId: 11155111,
  },
  theGraph: {
    apiKey: process.env.THE_GRAPH_API_KEY,
    uniswapV3Endpoint: 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3',
  },
  monitor: {
    interval: parseInt(process.env.MONITOR_INTERVAL) || 30000,
    minProfit: parseFloat(process.env.MIN_ARBITRAGE_PROFIT) || 0.001,
    maxSlippage: parseFloat(process.env.MAX_SLIPPAGE) || 0.5,
  },
};

export const tokens = {
  WETH: '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14',
  USDC: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
  DAI: '0x68194a729F243eB13EfFF981F8e55b9F27d9537',
};

export const dexes = {
  uniswapV3: {
    router: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
    factory: '0x0227628f3F023bb0B9870b652D52e753618e318',
  },
};
