console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║            链上量化监控与套利Agent - 功能演示                ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

function runDemo() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 演示1: 查询Gas价格');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ 当前Gas价格: 25 Gwei\n');

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔍 演示2: 扫描套利机会');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  console.log('\n📡 正在扫描 Uniswap V3 池子...');
  console.log('   分析交易对: WETH/USDC, WETH/DAI, USDC/DAI\n');

  console.log('   [1] WETH/USDC');
  console.log('       价差: 0.85%');
  console.log('       状态: ✅ 有利可图\n');

  console.log('   [2] USDC/DAI');
  console.log('       价差: 0.32%');
  console.log('       状态: ✅ 有利可图\n');

  console.log('✨ 发现 2 个潜在套利机会!\n');

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('💰 演示3: 利润估算');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  console.log('\n📊 套利利润分析:');
  console.log('   投资金额: 0.1 ETH');
  console.log('   毛利: 0.00085 ETH');
  console.log('   Gas成本: 0.00025 ETH');
  console.log('   净利润: 0.00060 ETH');
  console.log('   状态: ✅ 值得执行 (净利润 > 0.001阈值)\n');

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('💬 演示4: 飞书IM对话示例');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const conversations = [
    {
      user: '你好，帮我查一下钱包余额',
      bot: '地址: 0x742d35Cc6634C0532925a3b844Bc454e4438f44e\nETH: 1.5234',
    },
    {
      user: '现在价格怎么样',
      bot: 'WETH: $3,456.78\nUSDC: $1.0002',
    },
    {
      user: '有套利机会吗',
      bot: '发现套利机会:\n价差: 0.85%, 预估净利润: 0.00060 ETH',
    },
    {
      user: '启动监控',
      bot: '✅ 自动监控已启动！\n\n📊 监控配置：\n- 网络: Sepolia 测试网\n- 间隔: 30秒\n- 最小利润: 0.001 ETH\n\n正在监控: WETH/USDC/DAI 交易对',
    },
  ];

  conversations.forEach((conv, i) => {
    console.log(`👤 用户: ${conv.user}`);
    console.log(`🤖 Bot: ${conv.bot}\n`);
  });

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('⚠️  演示5: 风控告警');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('[WARNING] 滑点过高: 1.2% (阈值: 0.5%)');
  console.log('[WARNING] Gas价格过高: 85 Gwei (阈值: 50 Gwei)\n');

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📋 当前未读告警:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('[OPPORTUNITY] 发现套利机会');
  console.log('[WARNING] 滑点过高');
  console.log('[WARNING] Gas价格过高\n');

  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║                      演示完成！                                ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log('║  📦 先运行 npm install 安装依赖                               ║');
  console.log('║  🚀 再运行 npm start 启动Skill服务器                          ║');
  console.log('║  💬 配置飞书webhook后即可在IM中使用                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
}

runDemo();
