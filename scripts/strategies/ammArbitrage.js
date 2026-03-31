import { ethers } from 'ethers';
import { DataFetcher } from '../blockchain/dataFetcher.js';
import { config, tokens } from '../config.js';

export class AMMArbitrage {
  constructor() {
    this.dataFetcher = new DataFetcher();
  }

  async calculatePriceDifference(tokenA, tokenB) {
    try {
      const pools = await this.dataFetcher.getUniswapV3PoolData(tokenA, tokenB);
      
      if (pools.length === 0) {
        return null;
      }

      const prices = pools.map(pool => ({
        pool: pool.id,
        token0Price: parseFloat(pool.token0Price),
        token1Price: parseFloat(pool.token1Price),
      }));

      if (prices.length >= 2) {
        const priceDiff = Math.abs(prices[0].token0Price - prices[1].token0Price);
        const percentageDiff = (priceDiff / prices[0].token0Price) * 100;
        
        return {
          tokenA,
          tokenB,
          prices,
          priceDiff,
          percentageDiff,
          profitable: percentageDiff > 0.1,
        };
      }

      return null;
    } catch (error) {
      console.error('计算价差失败:', error.message);
      return null;
    }
  }

  async scanForArbitrageOpportunities() {
    const opportunities = [];
    const tokenPairs = [
      [tokens.WETH, tokens.USDC],
      [tokens.WETH, tokens.DAI],
      [tokens.USDC, tokens.DAI],
    ];

    for (const [tokenA, tokenB] of tokenPairs) {
      const opportunity = await this.calculatePriceDifference(tokenA, tokenB);
      if (opportunity && opportunity.profitable) {
        opportunities.push(opportunity);
      }
    }

    return opportunities;
  }

  async estimateArbitrageProfit(opportunity, amount = 0.1) {
    try {
      const { priceDiff, percentageDiff } = opportunity;
      const grossProfit = amount * (percentageDiff / 100);
      
      const gasPrice = await this.dataFetcher.getGasPrice();
      const gasCost = gasPrice ? ethers.formatEther(gasPrice.gasPrice * BigInt(200000)) : 0;
      
      const netProfit = grossProfit - parseFloat(gasCost);
      
      return {
        grossProfit,
        gasCost: parseFloat(gasCost),
        netProfit,
        worthExecuting: netProfit > config.monitor.minProfit,
      };
    } catch (error) {
      console.error('估算套利利润失败:', error.message);
      return null;
    }
  }
}
