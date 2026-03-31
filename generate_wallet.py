#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
以太坊钱包生成器
生成助记词、私钥和以太坊地址
"""

from eth_account import Account
import json
from datetime import datetime

def generate_wallet():
    """生成完整的以太坊钱包"""
    
    print("🔐 正在生成以太坊钱包...\n")
    
    # 开启助记词功能
    Account.enable_unaudited_hdwallet_features()
    
    # 生成助记词（12个单词）
    mnemonic_phrase = Account.create_mnemonic()
    
    # 从助记词生成钱包
    acct = Account.from_mnemonic(mnemonic_phrase)
    
    wallet_info = {
        "timestamp": datetime.now().isoformat(),
        "mnemonic": mnemonic_phrase,
        "private_key": acct.key.hex(),
        "address": acct.address,
    }
    
    # 打印结果
    print("=" * 60)
    print("✅ 助记词（12个单词，最重要！请妥善保存）：")
    print("-" * 60)
    print(mnemonic_phrase)
    print("=" * 60)
    print("\n✅ 私钥（64位字符串）：")
    print("-" * 60)
    print(wallet_info["private_key"])
    print("=" * 60)
    print("\n✅ 以太坊地址：")
    print("-" * 60)
    print(wallet_info["address"])
    print("=" * 60)
    
    # 保存到文件
    filename = f"wallet_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(wallet_info, f, indent=2, ensure_ascii=False)
    
    print(f"\n💾 钱包信息已保存到: {filename}")
    print("\n⚠️  重要提示：")
    print("   1. 请务必备份助记词！")
    print("   2. 不要将助记词告诉任何人！")
    print("   3. 不要将私钥上传到公开仓库！")
    print("   4. 建议先在测试网使用！")
    
    return wallet_info

if __name__ == "__main__":
    try:
        generate_wallet()
    except ImportError:
        print("❌ 需要先安装 eth-account 库")
        print("   运行: pip install eth-account")
    except Exception as e:
        print(f"❌ 生成钱包时出错: {e}")
