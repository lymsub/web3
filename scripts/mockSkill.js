#!/usr/bin/env node

import readline from 'readline';

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║      链上量化监控与套利Agent Skill - 纯模拟模式              ║');
console.log('║               (不需要真实区块链，完全本地运行)                 ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

class MockArbitrageSkill {
  constructor() {
    this.isMonitoring = false;
    this.monitorInterval = null;
    this.alerts = [];
    
    this.wallet = {
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      ethBalance: 10.5,
      tokens: {
        USDC: 5000,
        DAI: 3000,
      }
    };
    
    this.prices = {
      WETH: { price: 3456.78, trend: 0 },
      USDC: { price: 1.0002, trend: 0 },
      DAI: { price: 1.0005, trend: 0 },
    };
    
    this.pools = [
      { id: 'pool1', name: 'WETH/USDC', dex: 'Uniswap V3', price: 3450.12 },
      { id: 'pool2', name: 'WETH/USDC', dex: 'SushiSwap', price: 3458.45 },
      { id: 'pool3', name: 'USDC/DAI', dex: 'Uniswap V3', price: 1.0003 },
      { id: 'pool4', name: 'USDC/DAI', dex: 'Curve', price: 0.9998 },
    ];
    
    this.gasPrice = 25;
  }

  start() {
    this.showWelcome();
    this.startInteractiveMode();
  }

  showWelcome() {
    console.log('💡 欢迎使用纯模拟模式！');
    console.log('   - 不需要任何链上配置');
    console.log('   - 所有数据都是本地模拟的');
    console.log('   - 可以随意测试所有功能\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 可用命令:');
    console.log('   余额/balance  - 查询钱包余额');
    console.log('   价格/price    - 查询代币价格');
    console.log('   池子/pools    - 查看DEX池子');
    console.log('   套利/arbitrage- 扫描套利机会');
    console.log('   告警/alert    - 查看未读告警');
    console.log('   启动/start    - 开始自动监控');
    console.log('   停止/stop     - 停止自动监控');
    console.log('   状态/status   - 查看运行状态');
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
      rl.question('👤 输入命令: ', (input) => {
        const cmd = input.trim();
        
        if (cmd === '退出' || cmd === 'quit' || cmd === 'exit') {
          this.stopMonitoring();
          console.log('\n👋 再见！\n');
          rl.close();
          return;
        }
        
        if (cmd) {
          this.processCommand(cmd);
        }
        
        ask();
      });
    };
    
    ask();
  }

  processCommand(input) {
    const cmd = input.toLowerCase();
    
    console.log('');
    
    if (cmd.includes('余额') || cmd.includes('balance')) {
      this.showBalance();
    } else if (cmd.includes('价格') || cmd.includes('price')) {
      this.showPrices();
    } else if (cmd.includes('池子') || cmd.includes('pools')) {
      this.showPools();
    } else if (cmd.includes('套利') || cmd.includes('arbitrage') || cmd.includes('扫描')) {
      this.scanArbitrage();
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

  showBalance() {
    console.log('📊 钱包余额:');
    console.log(`   地址: ${this.wallet.address}`);
    console.log(`   ETH: ${this.wallet.ethBalance.toFixed(4)}`);
    console.log(`   USDC: ${this.wallet.tokens.USDC.toFixed(2)}`);
    console.log(`   DAI: ${this.wallet.tokens.DAI.toFixed(2)}\n`);
  }

  showPrices() {
    this.updatePrices();
    console.log('💰 当前代币价格:');
    Object.entries(this.prices).forEach(([token, data]) => {
      const trend = data.trend > 0 ? '📈' : data.trend < 0 ? '📉' : '➡️';
      console.log(`   ${trend} ${token}: $${data.price.toFixed(token === 'WETH' ? 2 : 4)}`);
    });
    console.log(`   ⛽ Gas: ${this.gasPrice} Gwei\n`);
  }

  showPools() {
    this.updatePools();
    console.log('🌊 DEX池子数据:');
    this.pools.forEach(pool => {
      console.log(`   [${pool.dex}] ${pool.name}: ${pool.price.toFixed(pool.name.includes('WETH') ? 2 : 4)}`);
    });
    console.log('');
  }

  scanArbitrage() {
    console.log('🔍 正在扫描套利机会...');
    
    this.updatePools();
    const opportunities = this.findArbitrageOpportunities();
    
    if (opportunities.length === 0) {
      console.log('📉 暂未发现有利可图的套利机会\n');
      return;
    }
    
    console.log(`✨ 发现 ${opportunities.length} 个潜在套利机会！\n`);
    
    opportunities.forEach((opp, i) => {
      console.log(`   [${i + 1}] ${opp.pair}`);
      console.log(`       买入: ${opp.buyFrom} @ ${opp.buyPrice.toFixed(4)}`);
      console.log(`       卖出: ${opp.sellTo} @ ${opp.sellPrice.toFixed(4)}`);
      console.log(`       价差: ${opp.diffPercent.toFixed(2)}%`);
      console.log(`       预估利润: ${opp.estimatedProfit.toFixed(4)} ETH`);
      
      if (opp.worthExecuting) {
        console.log(`       状态: ✅ 值得执行`);
        this.addAlert('opportunity', `发现${opp.pair}套利机会`, opp);
      } else {
        console.log(`       状态: ⚠️  利润过低或Gas过高`);
      }
      console.log('');
    });
  }

  findArbitrageOpportunities() {
    const opportunities = [];
    
    const wethPools = this.pools.filter(p => p.name === 'WETH/USDC');
    if (wethPools.length >= 2) {
      const minPool = wethPools.reduce((a, b) => a.price < b.price ? a : b);
      const maxPool = wethPools.reduce((a, b) => a.price > b.price ? a : b);
      
      if (minPool.price !== maxPool.price) {
        const diffPercent = ((maxPool.price - minPool.price) / minPool.price) * 100;
        const estimatedProfit = 0.1 * (diffPercent / 100) - (this.gasPrice * 0.000001 * 200);
        
        opportunities.push({
          pair: 'WETH/USDC',
          buyFrom: minPool.dex,
          buyPrice: minPool.price,
          sellTo: maxPool.dex,
          sellPrice: maxPool.price,
          diffPercent,
          estimatedProfit,
          worthExecuting: estimatedProfit > 0.0001
        });
      }
    }
    
    const usdcPools = this.pools.filter(p => p.name === 'USDC/DAI');
    if (usdcPools.length >= 2) {
      const minPool = usdcPools.reduce((a, b) => a.price < b.price ? a : b);
      const maxPool = usdcPools.reduce((a, b) => a.price > b.price ? a : b);
      
      if (minPool.price !== maxPool.price) {
        const diffPercent = ((maxPool.price - minPool.price) / minPool.price) * 100;
        const estimatedProfit = 1000 * (diffPercent / 100) / this.prices.WETH.price - (this.gasPrice * 0.000001 * 150);
        
        opportunities.push({
          pair: 'USDC/DAI',
          buyFrom: minPool.dex,
          buyPrice: minPool.price,
          sellTo: maxPool.dex,
          sellPrice: maxPool.price,
          diffPercent,
          estimatedProfit,
          worthExecuting: estimatedProfit > 0.0001
        });
      }
    }
    
    return opportunities;
  }

  showAlerts() {
    if (this.alerts.length === 0) {
      console.log('📭 暂无未读告警\n');
      return;
    }
    
    console.log(`📋 未读告警 (${this.alerts.length}条):\n`);
    this.alerts.slice(0, 5).forEach((alert, i) => {
      const icon = alert.type === 'opportunity' ? '💰' : alert.type === 'warning' ? '⚠️' : alert.type === 'error' ? '❌' : 'ℹ️';
      console.log(`   [${i + 1}] ${icon} [${alert.type.toUpperCase()}] ${alert.message}`);
      console.log(`       时间: ${alert.time}`);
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
    console.log('   每5秒扫描一次套利机会\n');
    
    this.addAlert('info', '监控已启动');
    
    let count = 0;
    this.monitorInterval = setInterval(() => {
      count++;
      this.updatePrices();
      this.updatePools();
      this.gasPrice = 20 + Math.floor(Math.random() * 30);
      
      const opps = this.findArbitrageOpportunities().filter(o => o.worthExecuting);
      if (opps.length > 0) {
        console.log(`\n🚨 [监控${count}] 发现 ${opps.length} 个套利机会！`);
        opps.forEach(opp => {
          console.log(`   ${opp.pair}: ${opp.diffPercent.toFixed(2)}% 利润: ${opp.estimatedProfit.toFixed(4)} ETH`);
          this.addAlert('opportunity', `发现${opp.pair}套利机会`, opp);
        });
        console.log('');
      } else {
        if (count % 3 === 0) {
          console.log(`📊 [监控${count}] 扫描完成，未发现机会 (Gas: ${this.gasPrice} Gwei)`);
        }
      }
    }, 5000);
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
    console.log('📊 Agent状态:');
    console.log(`   状态: ${status}`);
    console.log(`   网络: 模拟网络 (Sepolia模式)`);
    console.log(`   监控间隔: 5秒`);
    console.log(`   Gas价格: ${this.gasPrice} Gwei`);
    console.log(`   未读告警: ${this.alerts.length}条`);
    console.log(`   钱包余额: ${this.wallet.ethBalance.toFixed(4)} ETH\n`);
  }

  showHelp() {
    console.log('📖 帮助信息:');
    console.log('');
    console.log('💰 余额/balance - 查看钱包资产');
    console.log('💵 价格/price    - 查看代币价格');
    console.log('🌊 池子/pools    - 查看DEX池子数据');
    console.log('🔍 套利/arbitrage- 扫描套利机会');
    console.log('🔔 告警/alert    - 查看告警列表');
    console.log('▶️  启动/start    - 开启自动监控');
    console.log('⏸️  停止/stop     - 停止自动监控');
    console.log('📊 状态/status   - 查看运行状态');
    console.log('❓ 帮助/help     - 显示此帮助');
    console.log('🚪 退出/quit     - 退出程序');
    console.log('');
    console.log('💡 提示: 这是纯模拟模式，所有数据都是本地生成的，');
    console.log('   不需要任何真实的区块链配置！\n');
  }

  updatePrices() {
    Object.keys(this.prices).forEach(token => {
      const change = (Math.random() - 0.5) * (token === 'WETH' ? 10 : 0.002);
      this.prices[token].price += change;
      this.prices[token].trend = change;
      
      if (token === 'WETH' && this.prices[token].price < 3000) this.prices[token].price = 3000 + Math.random() * 100;
      if (token === 'WETH' && this.prices[token].price > 4000) this.prices[token].price = 4000 - Math.random() * 100;
    });
  }

  updatePools() {
    this.pools.forEach(pool => {
      const baseChange = pool.name.includes('WETH') ? 5 : 0.001;
      pool.price += (Math.random() - 0.5) * baseChange;
    });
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

const skill = new MockArbitrageSkill();
skill.start();
