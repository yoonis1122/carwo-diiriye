const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/appError');
const crypto = require('crypto');

class PurchaseService {
  async createPurchase(data, userId) {
    if (!data.items || data.items.length === 0) {
      throw new AppError('Purchase must have at least one item', 400);
    }

    const grandTotal = data.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitCost)), 0);
    
    let paymentStatus = data.paymentStatus || 'UNPAID';
    let paidAmount = Number(data.paidAmount) || 0;

    if (paymentStatus === 'PAID') {
      paidAmount = grandTotal;
    } else if (paymentStatus === 'UNPAID') {
      paidAmount = 0;
    } else if (paymentStatus === 'PARTIAL') {
      if (paidAmount >= grandTotal && grandTotal > 0) {
        paymentStatus = 'PAID';
        paidAmount = grandTotal;
      } else if (paidAmount <= 0) {
        paymentStatus = 'UNPAID';
        paidAmount = 0;
      }
    }

    const dueAmount = Math.max(0, grandTotal - paidAmount);

    const purchaseData = {
      referenceNo: 'PUR-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
      supplierId: data.supplierId,
      userId: userId,
      grandTotal,
      paidAmount,
      dueAmount,
      paymentStatus,
      status: data.status || 'RECEIVED'
    };

    return purchaseRepository.createWithItems(purchaseData, data.items);
  }

  async getAllPurchases() {
    return purchaseRepository.findAll();
  }

  async getPurchaseById(id) {
    const purchase = await purchaseRepository.findById(id);
    if (!purchase || purchase.deletedAt) {
      throw new AppError('Purchase not found', 404);
    }
    return purchase;
  }

  async deletePurchase(id) {
    const purchase = await this.getPurchaseById(id);
    return purchaseRepository.softDelete(purchase.id);
  }

  async updatePurchase(id, data) {
    const purchase = await this.getPurchaseById(id);
    
    let grandTotal = purchase.grandTotal;
    if (data.items && data.items.length > 0) {
      grandTotal = data.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitCost)), 0);
    } else if (data.grandTotal !== undefined) {
      grandTotal = Number(data.grandTotal);
    }

    let paymentStatus = data.paymentStatus || purchase.paymentStatus;
    let paidAmount = data.paidAmount !== undefined ? Number(data.paidAmount) : Number(purchase.paidAmount);

    if (paymentStatus === 'PAID') {
      paidAmount = grandTotal;
    } else if (paymentStatus === 'UNPAID') {
      paidAmount = 0;
    } else if (paymentStatus === 'PARTIAL') {
      if (paidAmount >= grandTotal && grandTotal > 0) {
        paymentStatus = 'PAID';
        paidAmount = grandTotal;
      } else if (paidAmount <= 0) {
        paymentStatus = 'UNPAID';
        paidAmount = 0;
      }
    }

    const dueAmount = Math.max(0, grandTotal - paidAmount);

    const updateData = {
      status: data.status || purchase.status,
      paymentStatus,
      paidAmount,
      grandTotal,
      dueAmount
    };

    return purchaseRepository.update(purchase.id, updateData, data.items);
  }
}

module.exports = new PurchaseService();
