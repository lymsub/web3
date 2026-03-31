import { ethers } from 'ethers';

export class AlertManager {
  constructor() {
    this.alerts = [];
    this.maxAlerts = 100;
  }

  addAlert(type, message, data = {}) {
    const alert = {
      id: Date.now(),
      type,
      message,
      data,
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    this.alerts.unshift(alert);
    
    if (this.alerts.length > this.maxAlerts) {
      this.alerts.pop();
    }
    
    console.log(`[${type.toUpperCase()}] ${message}`);
    return alert;
  }

  getAlerts(type = null, unreadOnly = false) {
    let filtered = [...this.alerts];
    
    if (type) {
      filtered = filtered.filter(a => a.type === type);
    }
    
    if (unreadOnly) {
      filtered = filtered.filter(a => !a.read);
    }
    
    return filtered;
  }

  markAsRead(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.read = true;
    }
  }

  checkSlippage(expectedPrice, actualPrice, maxSlippage) {
    const slippage = Math.abs((actualPrice - expectedPrice) / expectedPrice) * 100;
    
    if (slippage > maxSlippage) {
      this.addAlert('warning', `滑点过高: ${slippage.toFixed(2)}%`, {
        expectedPrice,
        actualPrice,
        maxSlippage,
        slippage,
      });
      return false;
    }
    
    return true;
  }

  checkBalance(balance, requiredAmount, tokenName) {
    if (parseFloat(balance) < requiredAmount) {
      this.addAlert('error', `余额不足: ${tokenName}`, {
        balance,
        requiredAmount,
        tokenName,
      });
      return false;
    }
    return true;
  }

  checkGasPrice(gasPrice, maxGasPrice) {
    const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice, 'gwei'));
    
    if (gasPriceGwei > maxGasPrice) {
      this.addAlert('warning', `Gas价格过高: ${gasPriceGwei} Gwei`, {
        gasPriceGwei,
        maxGasPrice,
      });
      return false;
    }
    return true;
  }
}
