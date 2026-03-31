import { Client } from '@larksuiteoapi/node-sdk';
import { config } from '../config.js';
import { DataFetcher } from '../blockchain/dataFetcher.js';
import { WalletManager } from '../blockchain/wallet.js';
import { AMMArbitrage } from '../strategies/ammArbitrage.js';
import { AlertManager } from '../risk/alertManager.js';

export class FeishuSkillHandler {
  constructor() {
    this.client = new Client({
      appId: config.feishu.appId,
      appSecret: config.feishu.appSecret,
    });
    
    this.dataFetcher = new DataFetcher();
    this.wallet = new WalletManager();
    this.arbitrage = new AMMArbitrage();
    this.alertManager = new AlertManager();
  }

  async handleMessage(event) {
    const message = event.message.content.toLowerCase();
    
    let response;
    
    if (message.includes('余额') || message.includes('balance')) {
      response = await this.handleBalanceQuery();
    } else if (message.includes('价格') || message.includes('price')) {
      response = await this.handlePriceQuery();
    } else if (message.includes('套利') || message.includes('arbitrage')) {
      response = await this.handleArbitrageScan();
    } else if (message.includes('告警') || message.includes('alert')) {
      response = await this.handleAlertsQuery();
    } else if (message.includes('帮助') || message.includes('help')) {
      response = this.handleHelp();
    } else {
      response = this.handleUnknownCommand();
    }
    
    return response;
  }

  async handleBalanceQuery() {
    const address = this.wallet.getAddress();
    if (!address) {
      return { text: '钱包未配置，请先设置私钥' };
    }
    
    const ethBalance = await this.dataFetcher.getWalletBalance(address);
    
    const balances = [
      `地址: ${address}`,
      `ETH: ${ethBalance}`,
    ];
    
    return { text: balances.join('\n') };
  }

  async handlePriceQuery() {
    const prices = [];
    
    const wethPrice = await this.dataFetcher.getTokenPrice('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2');
    const usdcPrice = await this.dataFetcher.getTokenPrice('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48');
    
    if (wethPrice) prices.push(`WETH: $${parseFloat(wethPrice).toFixed(2)}`);
    if (usdcPrice) prices.push(`USDC: $${parseFloat(usdcPrice).toFixed(4)}`);
    
    return { text: prices.length > 0 ? prices.join('\n') : '获取价格失败' };
  }

  async handleArbitrageScan() {
    const opportunities = await this.arbitrage.scanForArbitrageOpportunities();
    
    if (opportunities.length === 0) {
      return { text: '未发现有利可图的套利机会' };
    }
    
    const results = ['发现套利机会:'];
    
    for (const opp of opportunities) {
      const profitEstimate = await this.arbitrage.estimateArbitrageProfit(opp);
      if (profitEstimate) {
        results.push(`价差: ${opp.percentageDiff.toFixed(2)}%, 预估净利润: ${profitEstimate.netProfit.toFixed(4)} ETH`);
      }
    }
    
    return { text: results.join('\n') };
  }

  async handleAlertsQuery() {
    const alerts = this.alertManager.getAlerts(null, true);
    
    if (alerts.length === 0) {
      return { text: '暂无未读告警' };
    }
    
    const results = ['未读告警:'];
    alerts.slice(0, 5).forEach(alert => {
      results.push(`[${alert.type.toUpperCase()}] ${alert.message} (${alert.timestamp})`);
    });
    
    return { text: results.join('\n') };
  }

  handleHelp() {
    return {
      text: `链上量化监控与套利Agent 帮助:

📊 可用命令:
- 余额/balance - 查询钱包余额
- 价格/price - 查询代币价格
- 套利/arbitrage - 扫描套利机会
- 告警/alert - 查看未读告警
- 帮助/help - 显示此帮助

💡 功能说明:
- 实时监控 Uniswap V3 价格差
- 自动检测套利机会
- 风险控制与告警
- 测试网安全运行`
    };
  }

  handleUnknownCommand() {
    return { text: '未知命令，请输入"帮助"或"help"查看可用命令' };
  }

  async sendMessage(receiveId, content) {
    try {
      await this.client.im.message.create({
        params: { receive_id_type: 'user_id' },
        data: {
          receive_id: receiveId,
          msg_type: 'text',
          content: JSON.stringify({ text: content }),
        },
      });
    } catch (error) {
      console.error('发送飞书消息失败:', error.message);
    }
  }
}
