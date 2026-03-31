import { ethers } from 'ethers';
import { config } from '../config.js';

export class WalletManager {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.ethereum.rpcUrl);
    this.wallet = null;
    
    if (config.ethereum.privateKey) {
      this.wallet = new ethers.Wallet(config.ethereum.privateKey, this.provider);
    }
  }

  getAddress() {
    return this.wallet ? this.wallet.address : null;
  }

  async signMessage(message) {
    if (!this.wallet) {
      throw new Error('钱包未初始化');
    }
    return await this.wallet.signMessage(message);
  }

  async sendTransaction(tx) {
    if (!this.wallet) {
      throw new Error('钱包未初始化');
    }
    
    const txWithDefaults = {
      ...tx,
      chainId: config.ethereum.chainId,
    };
    
    const txResponse = await this.wallet.sendTransaction(txWithDefaults);
    return await txResponse.wait();
  }

  async transferETH(to, amount) {
    const tx = {
      to,
      value: ethers.parseEther(amount.toString()),
    };
    return await this.sendTransaction(tx);
  }

  async transferToken(tokenAddress, to, amount) {
    const erc20Abi = [
      'function transfer(address to, uint256 amount) returns (bool)',
      'function decimals() view returns (uint8)',
    ];
    
    const contract = new ethers.Contract(tokenAddress, erc20Abi, this.wallet);
    const decimals = await contract.decimals();
    const tx = await contract.transfer(to, ethers.parseUnits(amount.toString(), decimals));
    return await tx.wait();
  }
}
