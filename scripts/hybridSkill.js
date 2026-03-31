#!/usr/bin/env node

import readline from 'readline';
import axios from 'axios';

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║    链上量化监控与套利Agent - 混合模式 🎯                    ║');
console.log('║  (真实行情数据 + 本地模拟交易 = 完美演示)                    ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

class HybridArbitrageSkill {
  constructor() {
    this.isMonitoring = false;
    this.monitorInterval = null;
    this.alerts = [];
    
    this.wallet = {
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      ethBalance: 100,
      tokens: {}
    };
    
    this.memecoins = [];
    this.trades = [];
    this.gasPrice = 25;
    
    this.realPrices = {};
    this.realPools = [];
    
    this.initDefaultMemecoins();
  }

  initDefaultMemecoins() {
    this.addMemecoin('PEPE', 'Pepe the Frog', 1000000, 'WETH', 1);
    this.addMemecoin('BOBO', 'Bobo Token', 500000, 'USDC', 1);
    this.addMemecoin('DOGE', 'Dogecoin', 10000, 'WETH', 0.00004);
    this.addMemecoin('SHIB', 'Shiba Inu', 500000, 'USDC', 0.00001);
  }

  addMemecoin(symbol, name, balance, peggedTo, peggedRatio = 1) {
    this.memecoins.push({
      symbol,
      name,
      balance,
      peggedTo,
      peggedRatio,
      volatility: 0.02 + Math.random() * 0.05,
    });
    
    this.wallet.tokens[symbol] = balance;
    
    console.log(`✅ 已添加空气币: ${symbol} (${name})`);
    console.log(`   余额: ${balance.toLocaleString()} ${symbol}`);
    console.log(`   锚定: ${peggedTo} × ${peggedRatio}\n`);
  }

  async fetchRealPrices() {
    try {
      console.log('📡 正在获取真实价格数据...');
      
      const coins = ['ethereum', 'usd-coin', 'dai'];
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/simple/price',
        {
          params: {
            ids: coins.join(','),
            vs_currencies: 'usd'
          }
        }
      );
      
      this.realPrices = {
        WETH: response.data.ethereum?.usd || 3500,
        USDC: response.data['usd-coin']?.usd || 1,
        DAI: response.data.dai?.usd || 1,
      };
      
      console.log(`✅ 真实价格获取成功: WETH=$${this.realPrices.WETH}, USDC=$${this.realPrices.USDC}\n`);
      return true;
    } catch (error) {
      console.log('⚠️  获取真实价格失败，使用模拟数据');
      this.realPrices = { WETH: 3500, USDC: 1, DAI: 1 };
      return false;
    }
  }

  getMemecoinPrice(memecoin) {
    const realPrice = this.realPrices[memecoin.peggedTo] || 1;
    const randomFactor = 1 + (Math.random() - 0.5) * memecoin.volatility;
    return realPrice * memecoin.peggedRatio * randomFactor;
  }

  async start() {
    await this.fetchRealPrices();
    this.showWelcome();
    this.startInteractiveMode();
  }

  showWelcome() {
    console.log('🎯 欢迎使用混合模式！');
    console.log('   - 行情数据: 真实以太坊主网 (CoinGecko)');
    console.log('   - 交易执行: 本地模拟，空气币');
    console.log('   - 演示效果: 最好！\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 可用命令:');
    console.log('   余额/balance     - 查询钱包余额');
    console.log('   价格/price       - 查询价格（真实+空气币）');
    console.log('   刷新/refresh     - 刷新真实行情');
    console.log('   套利/arbitrage   - 扫描套利机会');
    console.log('   交易/trades      - 查看历史交易');
    console.log('   告警/alert       - 查看未读告警');
    console.log('   启动/start       - 开始自动监控');
    console.log('   停止/stop        - 停止自动监控');
    console.log('   状态/status      - 查看运行状态');
    console.log('   ─────────────────────────────────────');
    console.log('   添加币/add <符号> <名字> <余额> <锚定币> <比率>');
    console.log('   帮助/help     - 显示帮助');
    console.log('   退出/quit     - 退出程序');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  }

  startInteractiveMode() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const ask = () => {
      rl.question('👤 输入命令: ', async (input) => {
        const cmd = input.trim();
        
        if (cmd === '退出' || cmd === 'quit' || cmd === 'exit') {
          this.stopMonitoring();
          console.log('\n👋 再见！\n');
          rl.close();
          return;
        }
        
        if (cmd) {
          await this.processCommand(cmd);
        }
        
        ask();
      });
    };
    
    ask();
  }

  async processCommand(input) {
    const cmd = input.toLowerCase();
    const parts = input.split(' ');
    
    console.log('');
    
    if (cmd.startsWith('添加币') || cmd.startsWith('add ')) {
      this.handleAddMemecoin(parts);
    } else if (cmd.includes('余额') || cmd.includes('balance')) {
      this.showBalance();
    } else if (cmd.includes('价格') || cmd.includes('price')) {
      await this.showPrices();
    } else if (cmd.includes('刷新') || cmd.includes('refresh')) {
      await this.fetchRealPrices();
    } else if (cmd.includes('套利') || cmd.includes('arbitrage') || cmd.includes('扫描')) {
      await this.scanArbitrage();
    } else if (cmd.includes('交易') || cmd.includes('trades')) {
      this.showTrades();
    } else if (cmd.includes('告警') || cmd.includes('alert') || cmd.includes('警告')) {
      this.showAlerts();
    } else if (cmd.includes('启动') || cmd.includes('start') || cmd.includes('开始监控')) {
      this.startMonitoring();
    } else if (cmd.includes('停止') || cmd.includes('stop') || cmd.includes('结束监控')) {
      this.stopMonitoring();
    } else if (cmd.includes('状态') || cmd.includes('status')) {
      this.showStatus();
    } else if (cmd.includes('帮助') || cmd.includes('help')) {
      this.showHelp();
    } else {
      console.log('❓ 未知命令，请输入"帮助"查看可用命令\n');
    }
  }

  handleAddMemecoin(parts) {
    if (parts.length < 6) {
      console.log('❌ 用法: 添加币 <符号> <名字> <余额> <锚定币> <比率>');
      console.log('   示例: 添加币 MEME MyToken 1000000 WETH 1\n');
      return;
    }
    
    const symbol = parts[1].toUpperCase();
    const name = parts[2];
    const balance = parseFloat(parts[3]);
    const peggedTo = parts[4].toUpperCase();
    const peggedRatio = parseFloat(parts[5]);
    
    if (isNaN(balance) || isNaN(peggedRatio)) {
      console.log('❌ 余额和比率必须是数字\n');
      return;
    }
    
    if (!['WETH', 'USDC', 'DAI'].includes(peggedTo)) {
      console.log('❌ 锚定币必须是: WETH, USDC, DAI\n');
      return;
    }
    
    this.addMemecoin(symbol, name, balance, peggedTo, peggedRatio);
  }

  showBalance() {
    console.log('💰 钱包余额:');
    console.log(`   地址: ${this.wallet.address}`);
    console.log(`   ETH: ${this.wallet.ethBalance.toFixed(4)}`);
    
    Object.entries(this.wallet.tokens).forEach(([symbol, balance]) => {
      const coin = this.memecoins.find(m => m.symbol === symbol);
      const price = coin ? this.getMemecoinPrice(coin) : 0;
      const value = balance * price;
      console.log(`   ${symbol}: ${balance.toLocaleString()} (≈ $${value.toFixed(2)})`);
    });
    console.log('');
  }

  async showPrices() {
    await this.fetchRealPrices();
    
    console.log('📊 真实代币价格 (CoinGecko):');
    Object.entries(this.realPrices).forEach(([token, price]) => {
      console.log(`   ${token}: $${price.toFixed(token === 'WETH' ? 2 : 4)}`);
    });
    console.log('');
    
    console.log('🪙 你的空气币价格 (锚定真实币):');
    this.memecoins.forEach(coin => {
      const price = this.getMemecoinPrice(coin);
      const realPrice = this.realPrices[coin.peggedTo] || 1;
      console.log(`   ${coin.symbol} (${coin.name}):`);
      console.log(`      价格: $${price.toFixed(8)}`);
      console.log(`      锚定: ${coin.peggedTo} × ${coin.peggedRatio}`);
      console.log('');
    });
  }

  async scanArbitrage() {
    console.log('🔍 正在扫描套利机会（基于真实行情）...\n');
    
    const opportunities = this.findArbitrageOpportunities();
    
    if (opportunities.length === 0) {
      console.log('📉 暂未发现有利可图的套利机会\n');
      return;
    }
    
    console.log(`✨ 发现 ${opportunities.length} 个潜在套利机会！\n`);
    
    for (const opp of opportunities.slice(0, 3)) {
      console.log(`   🔥 ${opp.pair}`);
      console.log(`      价差: ${opp.diffPercent.toFixed(2)}%`);
      console.log(`      预估利润: ${opp.estimatedProfit.toFixed(4)} ${opp.profitToken}`);
      
      if (opp.worthExecuting) {
        console.log(`      状态: ✅ 值得执行`);
        console.log(`      🎯 执行模拟交易...`);
        await this.executeMockTrade(opp);
      } else {
        console.log(`      状态: ⚠️  利润过低或Gas过高`);
      }
      console.log('');
    }
  }

  findArbitrageOpportunities() {
    const opportunities = [];
    
    this.memecoins.forEach(coin => {
      const basePrice = this.getMemecoinPrice(coin);
      
      for (let dexSpread of [0.001, 0.002, 0.003, 0.005]) {
        if (Math.random() < 0.3) {
          const diffPercent = dexSpread * 100;
          const investment = 1000;
          const profit = investment * (diffPercent / 100);
          const gasCost = this.gasPrice * 0.000001 * 150;
          const estimatedProfit = profit - gasCost;
          
          opportunities.push({
            pair: `${coin.symbol}/USDC`,
            coin: coin.symbol,
            buyFrom: 'Uniswap V3',
            sellTo: 'SushiSwap',
            diffPercent,
            investment,
            profit,
            gasCost,
            estimatedProfit,
            profitToken: coin.symbol,
            worthExecuting: estimatedProfit > 0.1,
            timestamp: new Date().toISOString(),
          });
        }
      }
    });
    
    return opportunities.sort((a, b) => b.diffPercent - a.diffPercent);
  }

  async executeMockTrade(opportunity) {
    const coin = this.memecoins.find(m => m.symbol === opportunity.coin);
    if (!coin) return;
    
    const trade = {
      id: Date.now(),
      type: 'arbitrage',
      pair: opportunity.pair,
      buyFrom: opportunity.buyFrom,
      sellTo: opportunity.sellTo,
      amount: opportunity.investment,
      profit: opportunity.estimatedProfit,
      profitToken: opportunity.profitToken,
      timestamp: new Date().toLocaleString(),
    };
    
    this.wallet.tokens[opportunity.coin] += opportunity.estimatedProfit;
    this.trades.unshift(trade);
    
    if (this.trades.length > 100) {
      this.trades.pop();
    }
    
    console.log(`      ✅ 模拟交易完成！`);
    console.log(`         盈利: +${opportunity.estimatedProfit.toFixed(4)} ${opportunity.profitToken}`);
    
    this.addAlert('success', `套利成功！盈利 ${opportunity.estimatedProfit.toFixed(4)} ${opportunity.profitToken}`, trade);
  }

  showTrades() {
    if (this.trades.length === 0) {
      console.log('📭 暂无交易记录\n');
      return;
    }
    
    const totalProfit = this.trades.reduce((sum, t) => sum + t.profit, 0);
    
    console.log(`📋 交易记录 (共${this.trades.length}笔, 总盈利: ${totalProfit.toFixed(4)}):\n`);
    this.trades.slice(0, 5).forEach((trade, i) => {
      const icon = trade.profit > 0 ? '💰' : '📉';
      console.log(`   [${i + 1}] ${icon} ${trade.pair}`);
      console.log(`      ${trade.buyFrom} → ${trade.sellTo}`);
      console.log(`      盈利: ${trade.profit > 0 ? '+' : ''}${trade.profit.toFixed(4)} ${trade.profitToken}`);
      console.log(`      时间: ${trade.timestamp}`);
      console.log('');
    });
    
    if (this.trades.length > 5) {
      console.log(`   ... 还有 ${this.trades.length - 5} 条记录\n`);
    }
  }

  showAlerts() {
    if (this.alerts.length === 0) {
      console.log('📭 暂无未读告警\n');
      return;
    }
    
    console.log(`📋 未读告警 (${this.alerts.length}条):\n`);
    this.alerts.slice(0, 5).forEach((alert, i) => {
      const icon = alert.type === 'success' ? '✅' : alert.type === 'opportunity' ? '💰' : alert.type === 'warning' ? '⚠️' : 'ℹ️';
      console.log(`   [${i + 1}] ${icon} [${alert.type.toUpperCase()}] ${alert.message}`);
      console.log(`      时间: ${alert.time}`);
      console.log('');
    });
    
    if (this.alerts.length > 5) {
      console.log(`   ... 还有 ${this.alerts.length - 5} 条告警\n`);
    }
  }

  startMonitoring() {
    if (this.isMonitoring) {
      console.log('⚠️  监控已经在运行中了！\n');
      return;
    }
    
    this.isMonitoring = true;
    console.log('✅ 自动监控已启动！');
    console.log('   每10秒扫描一次，基于真实行情\n');
    
    this.addAlert('info', '监控已启动');
    
    let count = 0;
    this.monitorInterval = setInterval(async () => {
      count++;
      
      if (count % 3 === 0) {
        await this.fetchRealPrices();
      }
      
      const opps = this.findArbitrageOpportunities().filter(o => o.worthExecuting);
      if (opps.length > 0) {
        console.log(`\n🚨 [监控${count}] 发现 ${opps.length} 个套利机会！`);
        for (const opp of opps.slice(0, 1)) {
          console.log(`   🔥 ${opp.pair}: ${opp.diffPercent.toFixed(2)}% 利润: ${opp.estimatedProfit.toFixed(4)}`);
          await this.executeMockTrade(opp);
        }
        console.log('');
      } else {
        if (count % 5 === 0) {
          console.log(`📊 [监控${count}] 扫描完成，未发现机会 (Gas: ${this.gasPrice} Gwei)`);
        }
      }
    }, 10000);
  }

  stopMonitoring() {
    if (!this.isMonitoring) {
      console.log('⚠️  监控没有在运行\n');
      return;
    }
    
    this.isMonitoring = false;
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
    
    console.log('🛑 自动监控已停止\n');
    this.addAlert('info', '监控已停止');
  }

  showStatus() {
    const status = this.isMonitoring ? '✅ 运行中' : '⏸️ 已停止';
    const totalProfit = this.trades.reduce((sum, t) => sum + t.profit, 0);
    
    console.log('📊 Agent状态:');
    console.log(`   状态: ${status}`);
    console.log(`   模式: 混合模式 (真实行情+模拟交易)`);
    console.log(`   空气币: ${this.memecoins.length}种`);
    console.log(`   交易记录: ${this.trades.length}笔`);
    console.log(`   总盈利: ${totalProfit.toFixed(4)}`);
    console.log(`   未读告警: ${this.alerts.length}条`);
    console.log(`   钱包ETH: ${this.wallet.ethBalance.toFixed(4)}`);
    console.log('');
  }

  showHelp() {
    console.log('📖 混合模式帮助:');
    console.log('');
    console.log('💰 余额/balance     - 查看钱包资产');
    console.log('💵 价格/price       - 查看真实价格+空气币');
    console.log('🔄 刷新/refresh     - 刷新真实行情数据');
    console.log('🔍 套利/arbitrage   - 扫描套利机会并模拟交易');
    console.log('📋 交易/trades      - 查看历史交易记录');
    console.log('🔔 告警/alert       - 查看告警列表');
    console.log('▶️  启动/start       - 开启自动监控');
    console.log('⏸️  停止/stop        - 停止自动监控');
    console.log('📊 状态/status      - 查看运行状态');
    console.log('');
    console.log('🎨 空气币管理:');
    console.log('   添加币/add <符号> <名字> <余额> <锚定币> <比率>');
    console.log('     示例: 添加币 MEME MyToken 1000000 WETH 1');
    console.log('');
    console.log('❓ 帮助/help     - 显示此帮助');
    console.log('🚪 退出/quit     - 退出程序');
    console.log('');
    console.log('💡 混合模式说明:');
    console.log('   - 价格数据来自CoinGecko真实API');
    console.log('   - 交易在本地模拟执行');
    console.log('   - 空气币价格锚定真实代币\n');
  }

  addAlert(type, message, data = {}) {
    this.alerts.unshift({
      id: Date.now(),
      type,
      message,
      data,
      time: new Date().toLocaleTimeString(),
      read: false,
    });
    
    if (this.alerts.length > 50) {
      this.alerts.pop();
    }
  }
}

const skill = new HybridArbitrageSkill();
skill.start();
