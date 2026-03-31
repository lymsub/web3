import http from 'http';
import { FeishuSkillHandler } from './feishu/skillHandler.js';

export class SkillServer {
  constructor() {
    this.skillHandler = new FeishuSkillHandler();
    this.isMonitoring = false;
    this.monitorInterval = null;
    this.port = 3000;
  }

  async start() {
    const server = http.createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === '/webhook') {
        await this.handleWebhook(req, res);
      } else if (req.method === 'GET' && req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', monitoring: this.isMonitoring }));
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });

    server.listen(this.port, () => {
      console.log(`🚀 Skill服务器启动，端口: ${this.port}`);
      console.log(`📡 Webhook地址: http://localhost:${this.port}/webhook`);
      console.log(`💡 健康检查: http://localhost:${this.port}/health`);
      this.showWelcomeMessage();
    });
  }

  async handleWebhook(req, res) {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const event = JSON.parse(body);
        
        if (event.type === 'url_verification') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ challenge: event.challenge }));
          return;
        }

        if (event.header?.event_type === 'im.message.receive_v1') {
          await this.handleMessage(event);
        }

        res.writeHead(200);
        res.end('OK');
      } catch (error) {
        console.error('处理webhook错误:', error);
        res.writeHead(500);
        res.end('Error');
      }
    });
  }

  async handleMessage(event) {
    const message = event.event.message.content.toLowerCase();
    const senderId = event.event.sender.sender_id.user_id;
    
    console.log(`📨 收到消息: ${message} (来自: ${senderId})`);

    let response;

    if (message.includes('启动') || message.includes('start') || message.includes('开始监控')) {
      response = this.startMonitoring(senderId);
    } else if (message.includes('停止') || message.includes('stop') || message.includes('结束监控')) {
      response = this.stopMonitoring(senderId);
    } else if (message.includes('状态') || message.includes('status')) {
      response = this.getStatus();
    } else {
      response = await this.skillHandler.handleMessage(event);
    }

    if (response && response.text) {
      await this.skillHandler.sendMessage(senderId, response.text);
    }
  }

  startMonitoring(userId) {
    if (this.isMonitoring) {
      return { text: '⚠️ 监控已经在运行中了！' };
    }

    this.isMonitoring = true;
    console.log('🔔 开始自动监控...');

    this.monitorInterval = setInterval(async () => {
      await this.runMonitorCycle(userId);
    }, 30000);

    return {
      text: `✅ 自动监控已启动！

📊 监控配置：
- 网络: Sepolia 测试网
- 间隔: 30秒
- 最小利润: 0.001 ETH

正在监控: WETH/USDC/DAI 交易对`
    };
  }

  stopMonitoring(userId) {
    if (!this.isMonitoring) {
      return { text: '⚠️ 监控没有在运行' };
    }

    this.isMonitoring = false;
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }

    console.log('🔕 监控已停止');
    return { text: '🛑 自动监控已停止' };
  }

  async runMonitorCycle(userId) {
    try {
      console.log('🔍 执行监控周期...');
      const opportunities = await this.skillHandler.arbitrage.scanForArbitrageOpportunities();
      
      if (opportunities.length > 0) {
        let message = `🚨 发现 ${opportunities.length} 个套利机会！\n\n`;
        
        for (const opp of opportunities) {
          const profit = await this.skillHandler.arbitrage.estimateArbitrageProfit(opp);
          if (profit && profit.worthExecuting) {
            message += `💰 价差: ${opp.percentageDiff.toFixed(2)}%\n`;
            message += `   预估利润: ${profit.netProfit.toFixed(4)} ETH\n\n`;
          }
        }

        if (message !== `🚨 发现 ${opportunities.length} 个套利机会！\n\n`) {
          await this.skillHandler.sendMessage(userId, message);
          this.skillHandler.alertManager.addAlert('opportunity', '发现套利机会', { opportunities });
        }
      }
    } catch (error) {
      console.error('监控周期错误:', error);
    }
  }

  getStatus() {
    const status = this.isMonitoring ? '✅ 运行中' : '⏸️ 已停止';
    return {
      text: `📊 Agent状态:

状态: ${status}
网络: Sepolia测试网
监控间隔: 30秒

💡 输入"启动"开始监控，输入"停止"结束监控`
    };
  }

  showWelcomeMessage() {
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║           链上量化监控与套利Agent Skill                     ║');
    console.log('╠═══════════════════════════════════════════════════════════╣');
    console.log('║  🤖 Skill已就绪！                                            ║');
    console.log('║                                                             ║');
    console.log('║  💬 在飞书中使用以下命令:                                    ║');
    console.log('║     • 余额/balance  - 查询钱包余额                         ║');
    console.log('║     • 价格/price    - 查询代币价格                         ║');
    console.log('║     • 套利/arbitrage- 扫描套利机会                         ║');
    console.log('║     • 告警/alert    - 查看告警信息                         ║');
    console.log('║     • 启动/start    - 开始自动监控                         ║');
    console.log('║     • 停止/stop     - 停止自动监控                         ║');
    console.log('║     • 状态/status   - 查看运行状态                         ║');
    console.log('║                                                             ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log('');
  }
}
