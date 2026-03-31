# 链上量化监控与套利Agent Skill

> 🤖 基于飞书IM的链上量化监控与套利助手，实时监控DEX价格差，发现套利机会

## 功能特性

### 核心能力
- **链上数据抓取**: 支持The Graph、节点API等数据源
- **量化策略**: AMM套利、三角套利机会检测
- **钱包管理**: 钱包签名、合约调用、Gas优化
- **风控告警**: 异常交易、滑点监控、清算风险预警
- **飞书集成**: 通过飞书IM进行交互和通知

### 监控对象
- Uniswap V3 DEX
- WETH/USDC/DAI等主要代币
- Sepolia测试网络

## 飞书IM命令

| 命令 | 功能 |
|------|------|
| 余额/balance | 查询钱包余额 |
| 价格/price | 查询代币价格 |
| 套利/arbitrage | 扫描套利机会 |
| 告警/alert | 查看未读告警 |
| 启动/start | 开始自动监控 |
| 停止/stop | 结束自动监控 |
| 状态/status | 查看运行状态 |
| 帮助/help | 显示帮助信息 |

## 配置

### 环境变量 (.env)
```env
# 飞书配置
FEISHU_APP_ID=your_feishu_app_id
FEISHU_APP_SECRET=your_feishu_app_secret

# 以太坊配置
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/your_infura_key
PRIVATE_KEY=your_wallet_private_key

# 监控配置
MONITOR_INTERVAL=30000
MIN_ARBITRAGE_PROFIT=0.001
MAX_SLIPPAGE=0.5
```

## 使用方法

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件
```

### 3. 模拟测试
```bash
npm run test
```

### 4. 启动Skill服务器
```bash
npm start
```

## 项目结构

```
web3/
├── SKILL.md              # Skill描述文件
├── package.json          # 依赖配置
├── .env.example          # 环境变量示例
├── scripts/              # 代码目录
│   ├── index.js          # 主入口
│   ├── server.js         # Skill服务器
│   ├── config.js         # 配置管理
│   ├── test.js           # 模拟测试
│   ├── blockchain/
│   │   ├── dataFetcher.js
│   │   └── wallet.js
│   ├── strategies/
│   │   └── ammArbitrage.js
│   ├── risk/
│   │   └── alertManager.js
│   └── feishu/
│       └── skillHandler.js
└── README.md
```

## 作者
-

## 版本
1.0.0

## 许可证
MIT
