import { ethers } from 'ethers';
import axios from 'axios';
import { config, tokens, dexes } from '../config.js';

export class DataFetcher {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.ethereum.rpcUrl);
  }

  async getTokenPrice(tokenAddress) {
    try {
      const response = await axios.post(
        `https://api.geckoterminal.com/api/v2/simple/networks/eth/token_price/${tokenAddress}`
      );
      return response.data.data.attributes.token_prices[tokenAddress];
    } catch (error) {
      console.error('获取代币价格失败:', error.message);
      return null;
    }
  }

  async getUniswapV3PoolData(tokenA, tokenB, fee = 3000) {
    try {
      const query = `
        query {
          pools(where: {token0: "${tokenA.toLowerCase()}", token1: "${tokenB.toLowerCase()}", feeTier: ${fee}}) {
            id
            token0 { symbol }
            token1 { symbol }
            feeTier
            liquidity
            sqrtPrice
            tick
            token0Price
            token1Price
          }
        }
      `;
      
      const response = await axios.post(config.theGraph.uniswapV3Endpoint, { query });
      return response.data.data.pools;
    } catch (error) {
      console.error('获取Uniswap V3池子数据失败:', error.message);
      return [];
    }
  }

  async getGasPrice() {
    try {
      const feeData = await this.provider.getFeeData();
      return {
        maxFeePerGas: feeData.maxFeePerGas,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas,
        gasPrice: feeData.gasPrice,
      };
    } catch (error) {
      console.error('获取Gas价格失败:', error.message);
      return null;
    }
  }

  async getWalletBalance(walletAddress) {
    try {
      const balance = await this.provider.getBalance(walletAddress);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('获取钱包余额失败:', error.message);
      return null;
    }
  }

  async getTokenBalance(tokenAddress, walletAddress) {
    try {
      const erc20Abi = [
        'function balanceOf(address owner) view returns (uint256)',
        'function decimals() view returns (uint8)',
        'function symbol() view returns (string)',
      ];
      
      const contract = new ethers.Contract(tokenAddress, erc20Abi, this.provider);
      const [balance, decimals, symbol] = await Promise.all([
        contract.balanceOf(walletAddress),
        contract.decimals(),
        contract.symbol(),
      ]);
      
      return {
        balance: ethers.formatUnits(balance, decimals),
        decimals,
        symbol,
      };
    } catch (error) {
      console.error('获取代币余额失败:', error.message);
      return null;
    }
  }
}
