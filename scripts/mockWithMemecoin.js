#!/usr/bin/env node

import readline from 'readline';

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║    链上量化监控与套利Agent - 空气币模拟模式 🚀🌙            ║');
console.log('║          (自定义MEME币 + DEX池子 + 套利测试)                  ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

class MockMemecoinSkill {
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
    this.pools = [];
    this.gasPrice = 25;
    
    this.initDefaultMemecoins();
  }

  initDefaultMemecoins() {
    this.addMemecoin('PEPE', 'Pepe the Frog', 1000000, 0.000001);
    this.addMemecoin('BOBO', 'Bobo Token', 500000, 0.000002);
    this.addMemecoin('DOGE', 'Dogecoin', 10000, 0.15);
    this.addMemecoin('SHIB', 'Shiba Inu', 500000, 0.00001);
  }

  addMemecoin(symbol, name, balance, price) {
    this.memecoins.push({
      symbol,
      name,
      price: { current: price, base: price, trend: 0 },
      volatility: 0.05 + Math.random() * 0.1,
    });
    
    this.wallet.tokens[symbol] = balance;
    
    this.pools.push(
      { id: `${symbol}-uni`, name: `WETH/${symbol}`, dex: 'Uniswap V3', price: price, basePrice: price },
      { id: `${symbol}-sushi`, name: `WETH/${symbol}`, dex: 'SushiSwap', price: price * (0.98 + Math.random() * 0.04), basePrice: price }
    );
    
    console.log(`✅ 已添加空气币: ${symbol} (${name})`);
    console.log(`   余额: ${balance.toLocaleString()} ${symbol}`);
    console.log(`   价格: $${price}\n`);
  }

  removeMemecoin(symbol) {
    this.memecoins = this.memecoins.filter(m => m.symbol !== symbol);
    delete this.wallet.tokens[symbol];
    this.pools = this.pools.filter(p => !p.name.includes(symbol));
    console.log(`🗑️  已移除空气币: ${symbol}\n`);
  }

  start() {
    this.showWelcome();
    this.startInteractiveMode();
  }

  showWelcome() {
    console.log('🚀 欢迎使用空气币模拟模式！');
    console.log('   - 可以添加/删除自定义MEME币');
    console.log('   - 每个币自动创建2个DEX池子');
    console.log('   - 价格随机波动，模拟真实市场\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 可用命令:');
    console.log('   余额/balance     - 查询钱包余额');
    console.log('   价格/price       - 查询代币价格');
    console.log('   池子/pools       - 查看DEX池子');
    console.log('   套利/arbitrage   - 扫描套利机会');
    console.log('   告警/alert       - 查看未读告警');
    console.log('   启动/start       - 开始自动监控');
    console.log('   停止/stop        - 停止自动监控');
    console.log('   状态/status      - 查看运行状态');
    console.log('   ─────────────────────────────────────');
    console.log('   添加币/add <符号> <名字> <余额> <价格> - 添加空气币');
    console.log('   删除币/remove <符号>                    - 删除空气币');
    console.log('   拉盘/pump <符号> <百分比>                - 拉盘！');
    console.log('   砸盘/dump <符号> <百分比>                - 砸盘！');
    console.log('   ─────────────────────────────────────');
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
          console.log('\n👋 再见！记得DYOR！\n');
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
    const parts = input.split(' ');
    
    console.log('');
    
    if (cmd.startsWith('添加币') || cmd.startsWith('add ')) {
      this.handleAddMemecoin(parts);
    } else if (cmd.startsWith('删除币') || cmd.startsWith('remove ')) {
      this.handleRemoveMemecoin(parts);
    } else if (cmd.startsWith('拉盘') || cmd.startsWith('pump ')) {
      this.handlePump(parts);
    } else if (cmd.startsWith('砸盘') || cmd.startsWith('dump ')) {
      this.handleDump(parts);
    } else if (cmd.includes('余额') || cmd.includes('balance')) {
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

  handleAddMemecoin(parts) {
    if (parts.length < 5) {
      console.log('❌ 用法: 添加币 <符号> <名字> <余额> <价格>');
      console.log('   示例: 添加币 MEME MyMemecoin 1000000 0.000001\n');
      return;
    }
    
    const symbol = parts[1].toUpperCase();
    const name = parts[2];
    const balance = parseFloat(parts[3]);
    const price = parseFloat(parts[4]);
    
    if (isNaN(balance) || isNaN(price)) {
      console.log('❌ 余额和价格必须是数字\n');
      return;
    }
    
    this.addMemecoin(symbol, name, balance, price);
  }

  handleRemoveMemecoin(parts) {
    if (parts.length < 2) {
      console.log('❌ 用法: 删除币 <符号>');
      console.log('   示例: 删除币 PEPE\n');
      return;
    }
    
    const symbol = parts[1].toUpperCase();
    if (!this.memecoins.find(m => m.symbol === symbol)) {
      console.log(`❌ 找不到空气币: ${symbol}\n`);
      return;
    }
    
    this.removeMemecoin(symbol);
  }

  handlePump(parts) {
    if (parts.length < 3) {
      console.log('❌ 用法: 拉盘 <符号> <百分比>');
      console.log('   示例: 拉盘 PEPE 50 (拉涨50%)\n');
      return;
    }
    
    const symbol = parts[1].toUpperCase();
    const percent = parseFloat(parts[2]);
    
    const coin = this.memecoins.find(m => m.symbol === symbol);
    if (!coin) {
      console.log(`❌ 找不到空气币: ${symbol}\n`);
      return;
    }
    
    const multiplier = 1 + percent / 100;
    coin.price.current *= multiplier;
    coin.price.trend = percent;
    
    this.pools.forEach(pool => {
      if (pool.name.includes(symbol)) {
        pool.price *= multiplier;
      }
    });
    
    console.log(`🚀🚀🚀 ${symbol} 拉盘 ${percent}%！！！`);
    console.log(`   新价格: $${coin.price.current.toFixed(8)}\n`);
    
    this.addAlert('opportunity', `${symbol} 爆拉 ${percent}%！`, { symbol, percent });
  }

  handleDump(parts) {
    if (parts.length < 3) {
      console.log('❌ 用法: 砸盘 <符号> <百分比>');
      console.log('   示例: 砸盘 PEPE 30 (砸跌30%)\n');
      return;
    }
    
    const symbol = parts[1].toUpperCase();
    const percent = parseFloat(parts[2]);
    
    const coin = this.memecoins.find(m => m.symbol === symbol);
    if (!coin) {
      console.log(`❌ 找不到空气币: ${symbol}\n`);
      return;
    }
    
    const multiplier = 1 - percent / 100;
    coin.price.current *= multiplier;
    coin.price.trend = -percent;
    
    this.pools.forEach(pool => {
      if (pool.name.includes(symbol)) {
        pool.price *= multiplier;
      }
    });
    
    console.log(`📉📉📉 ${symbol} 砸盘 ${percent}%！！！`);
    console.log(`   新价格: $${coin.price.current.toFixed(8)}\n`);
    
    this.addAlert('warning', `${symbol} 暴跌 ${percent}%！`, { symbol, percent });
  }

  showBalance() {
    console.log('💰 钱包余额:');
    console.log(`   地址: ${this.wallet.address}`);
    console.log(`   ETH: ${this.wallet.ethBalance.toFixed(4)}`);
    
    Object.entries(this.wallet.tokens).forEach(([symbol, balance]) => {
      const coin = this.memecoins.find(m => m.symbol === symbol);
      const price = coin ? coin.price.current : 0;
      const value = balance * price;
      console.log(`   ${symbol}: ${balance.toLocaleString()} (≈ $${value.toFixed(2)})`);
    });
    console.log('');
  }

  showPrices() {
    this.updatePrices();
    console.log('📊 当前空气币价格:\n');
    
    this.memecoins.forEach(coin => {
      const trend = coin.price.trend > 0 ? '📈' : coin.price.trend < 0 ? '📉' : '➡️';
      const change = coin.price.trend > 0 ? `+${coin.price.trend.toFixed(1)}%` : `${coin.price.trend.toFixed(1)}%`;
      console.log(`   ${trend} ${coin.symbol} (${coin.name})`);
      console.log(`      价格: $${coin.price.current.toFixed(8)}`);
      console.log(`      波动: ${change}`);
      console.log('');
    });
    
    console.log(`   ⛽ Gas: ${this.gasPrice} Gwei\n`);
  }

  showPools() {
    this.updatePools();
    console.log('🌊 DEX池子数据:\n');
    
    this.memecoins.forEach(coin => {
      const coinPools = this.pools.filter(p => p.name.includes(coin.symbol));
      console.log(`   🪙 ${coin.symbol}:`);
      coinPools.forEach(pool => {
        const diffFromBase = ((pool.price - pool.basePrice) / pool.basePrice * 100).toFixed(2);
        const diffIndicator = diffFromBase > 0 ? '+' : '';
        console.log(`      [${pool.dex}] ${pool.price.toFixed(8)} (${diffIndicator}${diffFromBase}%)`);
      });
      console.log('');
    });
  }

  scanArbitrage() {
    console.log('🔍 正在扫描空气币套利机会...\n');
    
    this.updatePools();
    const opportunities = this.findArbitrageOpportunities();
    
    if (opportunities.length === 0) {
      console.log('📉 暂未发现有利可图的套利机会\n');
      return;
    }
    
    console.log(`✨ 发现 ${opportunities.length} 个潜在套利机会！\n`);
    
    opportunities.forEach((opp, i) => {
      console.log(`   [${i + 1}] 🔥 ${opp.pair}`);
      console.log(`      买入: ${opp.buyFrom} @ ${opp.buyPrice.toFixed(8)}`);
      console.log(`      卖出: ${opp.sellTo} @ ${opp.sellPrice.toFixed(8)}`);
      console.log(`      价差: ${opp.diffPercent.toFixed(2)}%`);
      console.log(`      预估利润: ${opp.estimatedProfit.toFixed(4)} ETH`);
      
      if (opp.worthExecuting) {
        console.log(`      状态: ✅ 值得执行 (冲！)`);
        this.addAlert('opportunity', `发现${opp.pair}套利机会`, opp);
      } else {
        console.log(`      状态: ⚠️  利润过低或Gas过高`);
      }
      console.log('');
    });
  }

  findArbitrageOpportunities() {
    const opportunities = [];
    
    this.memecoins.forEach(coin => {
      const coinPools = this.pools.filter(p => p.name.includes(coin.symbol));
      if (coinPools.length >= 2) {
        const minPool = coinPools.reduce((a, b) => a.price < b.price ? a : b);
        const maxPool = coinPools.reduce((a, b) => a.price > b.price ? a : b);
        
        if (minPool.price !== maxPool.price && maxPool.price > minPool.price) {
          const diffPercent = ((maxPool.price - minPool.price) / minPool.price) * 100;
          const investment = 0.1;
          const estimatedProfit = investment * (diffPercent / 100) - (this.gasPrice * 0.000001 * 200);
          
          opportunities.push({
            pair: `WETH/${coin.symbol}`,
            coin: coin.symbol,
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
    });
    
    return opportunities.sort((a, b) => b.diffPercent - a.diffPercent);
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
    console.log('   每5秒扫描一次套利机会\n');
    
    this.addAlert('info', '监控已启动');
    
    let count = 0;
    this.monitorInterval = setInterval(() => {
      count++;
      this.updatePrices();
      this.updatePools();
      this.gasPrice = 20 + Math.floor(Math.random() * 30);
      
      if (Math.random() < 0.2) {
        const randomCoin = this.memecoins[Math.floor(Math.random() * this.memecoins.length)];
        const randomChange = (Math.random() - 0.5) * 20;
        if (randomChange > 0) {
          const coin = this.memecoins.find(m => m.symbol === randomCoin.symbol);
          const multiplier = 1 + randomChange / 100;
          coin.price.current *= multiplier;
          coin.price.trend = randomChange;
          
          this.pools.forEach(pool => {
            if (pool.name.includes(randomCoin.symbol)) {
              pool.price *= (0.98 + Math.random() * 0.04) * multiplier;
            }
          });
          
          console.log(`\n🎲 [随机事件] ${randomCoin.symbol} 波动 ${randomChange.toFixed(1)}%！`);
        }
      }
      
      const opps = this.findArbitrageOpportunities().filter(o => o.worthExecuting);
      if (opps.length > 0) {
        console.log(`\n🚨 [监控${count}] 发现 ${opps.length} 个套利机会！`);
        opps.slice(0, 2).forEach(opp => {
          console.log(`   🔥 ${opp.pair}: ${opp.diffPercent.toFixed(2)}% 利润: ${opp.estimatedProfit.toFixed(4)} ETH`);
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
    console.log(`   网络: 空气币模拟网络`);
    console.log(`   空气币数量: ${this.memecoins.length}`);
    console.log(`   DEX池子: ${this.pools.length}`);
    console.log(`   未读告警: ${this.alerts.length}条`);
    console.log(`   钱包ETH: ${this.wallet.ethBalance.toFixed(4)}`);
    console.log('');
  }

  showHelp() {
    console.log('📖 空气币模拟模式帮助:');
    console.log('');
    console.log('💰 余额/balance     - 查看钱包资产');
    console.log('💵 价格/price       - 查看代币价格');
    console.log('🌊 池子/pools       - 查看DEX池子数据');
    console.log('🔍 套利/arbitrage   - 扫描套利机会');
    console.log('🔔 告警/alert       - 查看告警列表');
    console.log('▶️  启动/start       - 开启自动监控');
    console.log('⏸️  停止/stop        - 停止自动监控');
    console.log('📊 状态/status      - 查看运行状态');
    console.log('');
    console.log('🎨 空气币管理:');
    console.log('   添加币/add <符号> <名字> <余额> <价格>');
    console.log('     示例: 添加币 MEME MyToken 1000000 0.000001');
    console.log('   删除币/remove <符号>');
    console.log('     示例: 删除币 PEPE');
    console.log('');
    console.log('🎮 趣味功能:');
    console.log('   拉盘/pump <符号> <百分比> - 拉盘！');
    console.log('     示例: 拉盘 PEPE 50');
    console.log('   砸盘/dump <符号> <百分比> - 砸盘！');
    console.log('     示例: 砸盘 PEPE 30');
    console.log('');
    console.log('❓ 帮助/help     - 显示此帮助');
    console.log('🚪 退出/quit     - 退出程序');
    console.log('');
    console.log('💡 提示: 这是空气币模拟模式，可以随意添加自己的MEME币！');
    console.log('   每个币自动创建2个DEX池子，价格会随机波动\n');
  }

  updatePrices() {
    this.memecoins.forEach(coin => {
      const change = (Math.random() - 0.5) * coin.volatility * coin.price.current;
      coin.price.current += change;
      coin.price.trend = (change / coin.price.current) * 100;
      
      if (coin.price.current < coin.price.base * 0.1) {
        coin.price.current = coin.price.base * (0.8 + Math.random() * 0.4);
      }
      if (coin.price.current > coin.price.base * 10) {
        coin.price.current = coin.price.base * (5 + Math.random() * 5);
      }
    });
  }

  updatePools() {
    this.pools.forEach(pool => {
      const coinSymbol = pool.name.split('/')[1];
      const coin = this.memecoins.find(m => m.symbol === coinSymbol);
      
      if (coin) {
        const poolPremium = 0.98 + Math.random() * 0.04;
        pool.price = coin.price.current * poolPremium;
      }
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

const skill = new MockMemecoinSkill();
skill.start();
