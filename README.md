# 链上量化监控与套利Agent

基于飞书IM交互的链上量化监控与套利Agent Skill，运行在以太坊Sepolia测试网络上。

## 功能特性

### 核心功能
- **链上数据抓取**: 支持The Graph、节点API等数据源
- **量化策略**: AMM套利、三角套利机会检测
- **钱包管理**: 钱包签名、合约调用、Gas优化
- **风控告警**: 异常交易、滑点监控、清算风险预警
- **飞书集成**: 通过飞书IM进行交互和通知

### 监控对象
- Uniswap V3 DEX
- WETH/USDC/DAI等主要代币
- Sepolia测试网络

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置相关参数：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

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

### 3. 启动项目

```bash
npm start
```

## 项目结构

```
web3/
├── src/
│   ├── index.js                 # 主入口文件
│   ├── config.js                # 配置文件
│   ├── blockchain/
│   │   ├── dataFetcher.js      # 链上数据抓取模块
│   │   └── wallet.js            # 钱包管理模块
│   ├── strategies/
│   │   └── ammArbitrage.js      # AMM套利策略
│   ├── risk/
│   │   └── alertManager.js      # 风控告警管理
│   └── feishu/
│       └── skillHandler.js      # 飞书Skill处理
├── package.json
├── .env.example
└── README.md
```

## 飞书命令

通过飞书IM可以使用以下命令：

| 命令 | 功能 |
|------|------|
| 余额/balance | 查询钱包余额 |
| 价格/price | 查询代币价格 |
| 套利/arbitrage | 扫描套利机会 |
| 告警/alert | 查看未读告警 |
| 帮助/help | 显示帮助信息 |

## 核心模块说明

### DataFetcher (数据抓取)
- `getTokenPrice()` - 获取代币价格
- `getUniswapV3PoolData()` - 获取Uniswap V3池子数据
- `getGasPrice()` - 获取Gas价格
- `getWalletBalance()` - 获取钱包余额

### AMMArbitrage (套利策略)
- `calculatePriceDifference()` - 计算价格差异
- `scanForArbitrageOpportunities()` - 扫描套利机会
- `estimateArbitrageProfit()` - 估算套利利润

### WalletManager (钱包管理)
- `getAddress()` - 获取钱包地址
- `signMessage()` - 签名消息
- `sendTransaction()` - 发送交易
- `transferETH()` - 转账ETH
- `transferToken()` - 转账ERC20代币

### AlertManager (告警管理)
- `addAlert()` - 添加告警
- `getAlerts()` - 获取告警列表
- `checkSlippage()` - 滑点检查
- `checkBalance()` - 余额检查
- `checkGasPrice()` - Gas价格检查

## 安全说明

1. **测试网优先**: 本项目默认运行在Sepolia测试网络
2. **私钥安全**: 请勿将 `.env` 文件提交到代码仓库
3. **小额测试**: 即使在主网，也请先用小额资金测试
4. **风控机制**: 系统内置滑点、余额、Gas价格检查

## 扩展功能

可扩展的方向：
- 支持更多DEX（PancakeSwap、SushiSwap等）
- 支持更多链（Arbitrum、Optimism等）
- 添加更多策略（清算监控、MEV等）
- 可视化看板和收益报告
- RWA、稳定币、衍生品支持

## 许可证

MIT License
