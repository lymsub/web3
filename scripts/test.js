console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║        链上量化监控与套利Agent Skill - 模拟测试                ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

class MockSkillTester {
  constructor() {
    this.isMonitoring = false;
    this.alerts = [];
    this.wallet = {
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      ethBalance: '1.5234',
    };
    this.tokenPrices = {
      WETH: 3456.78,
      USDC: 1.0002,
      DAI: 1.0005,
    };
  }

  processMessage(message) {
    const msg = message.toLowerCase();
    
    console.log(`👤 用户: ${message}`);
    
    let response;

    if (msg.includes('余额') || msg.includes('balance')) {
      response = this.handleBalance();
    } else if (msg.includes('价格') || msg.includes('price')) {
      response = this.handlePrice();
    } else if (msg.includes('套利') || msg.includes('arbitrage') || msg.includes('扫描')) {
      response = this.handleArbitrage();
    } else if (msg.includes('告警') || msg.includes('alert') || msg.includes('警告')) {
      response = this.handleAlerts();
    } else if (msg.includes('启动') || msg.includes('start') || msg.includes('开始监控')) {
      response = this.handleStartMonitor();
    } else if (msg.includes('停止') || msg.includes('stop') || msg.includes('结束监控')) {
      response = this.handleStopMonitor();
    } else if (msg.includes('状态') || msg.includes('status')) {
      response = this.handleStatus();
    } else if (msg.includes('帮助') || msg.includes('help')) {
      response = this.handleHelp();
    } else {
      response = { text: '未知命令，请输入"帮助"或"help"查看可用命令' };
    }

    console.log(`🤖 Bot: ${response.text}\n`);
    return response;
  }

  handleBalance() {
    return {
      text: `地址: ${this.wallet.address}\nETH: ${this.wallet.ethBalance}`
    };
  }

  handlePrice() {
    return {
      text: `WETH: $${this.tokenPrices.WETH.toFixed(2)}\nUSDC: $${this.tokenPrices.USDC.toFixed(4)}\nDAI: $${this.tokenPrices.DAI.toFixed(4)}`
    };
  }

  handleArbitrage() {
    const opportunities = [
      { pair: 'WETH/USDC', diff: 0.85, profit: 0.00060 },
      { pair: 'USDC/DAI', diff: 0.32, profit: 0.00032 },
    ];

    let text = '发现套利机会:\n\n';
    opportunities.forEach(opp => {
      text += `${opp.pair}:\n`;
      text += `  价差: ${opp.diff.toFixed(2)}%\n`;
      text += `  预估净利润: ${opp.profit.toFixed(4)} ETH\n\n`;
    });

    this.alerts.push({
      type: 'opportunity',
      message: '发现套利机会',
      time: new Date().toLocaleTimeString(),
    });

    return { text };
  }

  handleAlerts() {
    if (this.alerts.length === 0) {
      return { text: '暂无未读告警' };
    }

    let text = '未读告警:\n\n';
    this.alerts.slice(0, 5).forEach((alert, i) => {
      text += `[${i + 1}] [${alert.type.toUpperCase()}] ${alert.message} (${alert.time})\n`;
    });

    return { text };
  }

  handleStartMonitor() {
    if (this.isMonitoring) {
      return { text: '⚠️ 监控已经在运行中了！' };
    }

    this.isMonitoring = true;
    
    this.alerts.push({
      type: 'info',
      message: '监控已启动',
      time: new Date().toLocaleTimeString(),
    });

    return {
      text: `✅ 自动监控已启动！

📊 监控配置：
- 网络: Sepolia 测试网
- 间隔: 30秒
- 最小利润: 0.001 ETH

正在监控: WETH/USDC/DAI 交易对

(模拟模式下，不会实际连接链上数据)`
    };
  }

  handleStopMonitor() {
    if (!this.isMonitoring) {
      return { text: '⚠️ 监控没有在运行' };
    }

    this.isMonitoring = false;
    
    this.alerts.push({
      type: 'info',
      message: '监控已停止',
      time: new Date().toLocaleTimeString(),
    });

    return { text: '🛑 自动监控已停止' };
  }

  handleStatus() {
    const status = this.isMonitoring ? '✅ 运行中' : '⏸️ 已停止';
    return {
      text: `📊 Agent状态:

状态: ${status}
网络: Sepolia测试网
监控间隔: 30秒
未读告警: ${this.alerts.length}条

💡 输入"启动"开始监控，输入"停止"结束监控`
    };
  }

  handleHelp() {
    return {
      text: `链上量化监控与套利Agent Skill 帮助:

📊 可用命令:
- 余额/balance  - 查询钱包余额
- 价格/price    - 查询代币价格
- 套利/arbitrage- 扫描套利机会
- 告警/alert    - 查看未读告警
- 启动/start    - 开始自动监控
- 停止/stop     - 停止自动监控
- 状态/status   - 查看运行状态
- 帮助/help     - 显示此帮助

💡 功能说明:
- 实时监控 Uniswap V3 价格差
- 自动检测套利机会
- 风险控制与告警
- 测试网安全运行

(当前为模拟测试模式)`
    };
  }
}

async function runInteractiveTest() {
  const tester = new MockSkillTester();
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎮 开始模拟交互测试');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const testMessages = [
    '帮助',
    '余额',
    '价格',
    '套利',
    '状态',
    '启动',
    '告警',
    '停止',
  ];

  for (const msg of testMessages) {
    await new Promise(r => setTimeout(r, 500));
    tester.processMessage(msg);
  }

  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║                    模拟测试完成！                              ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log('║  📦 运行 npm install 安装依赖                                 ║');
  console.log('║  🚀 运行 npm start 启动Skill服务器                            ║');
  console.log('║  🧪 运行 npm test 再次运行模拟测试                             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
}

runInteractiveTest();
