const saleRepository = require('../repositories/saleRepository');
const AppError = require('../utils/appError');
const crypto = require('crypto');

class SaleService {
  async createSale(data, userId) {
    if (!data.items || data.items.length === 0) {
      throw new AppError('Sale must have at least one item', 400);
    }

    const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const taxAmount = Number(data.taxAmount) || 0;
    const discount = Number(data.discount) || 0;
    const grandTotal = subtotal + taxAmount - discount;
    
    let paidAmount = Number(data.paidAmount) || 0;
    if (data.paymentMethod === 'CREDIT' && data.paidAmount === undefined) {
      paidAmount = 0;
    }
    
    const dueAmount = Math.max(0, grandTotal - paidAmount);
    
    let paymentStatus = 'UNPAID';
    if (paidAmount >= grandTotal && grandTotal > 0) paymentStatus = 'PAID';
    else if (paidAmount > 0) paymentStatus = 'PARTIAL';

    const saleData = {
      referenceNo: 'INV-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
      customerId: data.customerId || null,
      userId: userId,
      subtotal,
      taxAmount,
      discount,
      grandTotal,
      paidAmount,
      dueAmount,
      paymentStatus,
      paymentMethod: data.paymentMethod || 'CASH',
      transactionRef: data.transactionRef || null,
      customerPhone: data.customerPhone || null,
      status: data.status || 'COMPLETED'
    };

    return saleRepository.createWithItems(saleData, data.items, data.newCustomer);
  }

  async getAllSales() {
    return saleRepository.findAll();
  }

  async getSaleById(id) {
    const sale = await saleRepository.findById(id);
    if (!sale || sale.deletedAt) {
      throw new AppError('Sale not found', 404);
    }
    return sale;
  }

  async deleteSale(id) {
    const sale = await this.getSaleById(id);
    return saleRepository.softDelete(sale.id);
  }

  async updateSale(id, data) {
    const sale = await this.getSaleById(id);

    let items = data.items;
    let subtotal = sale.subtotal;
    if (items && items.length > 0) {
      subtotal = items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
    }

    const taxAmount = data.taxAmount !== undefined ? Number(data.taxAmount) : Number(sale.taxAmount);
    const discount = data.discount !== undefined ? Number(data.discount) : Number(sale.discount);
    const grandTotal = Math.max(0, subtotal + taxAmount - discount);

    let paymentStatus = data.paymentStatus || sale.paymentStatus;
    let paidAmount = data.paidAmount !== undefined ? Number(data.paidAmount) : Number(sale.paidAmount);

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
      status: data.status || sale.status,
      paymentStatus,
      paymentMethod: data.paymentMethod || sale.paymentMethod,
      transactionRef: data.transactionRef !== undefined ? data.transactionRef : sale.transactionRef,
      customerPhone: data.customerPhone !== undefined ? data.customerPhone : sale.customerPhone,
      subtotal,
      taxAmount,
      discount,
      grandTotal,
      paidAmount,
      dueAmount
    };

    return saleRepository.update(sale.id, updateData, items);
  }
}

module.exports = new SaleService();
