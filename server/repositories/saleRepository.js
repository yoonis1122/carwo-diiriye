const prisma = require('../config/prisma');
const AppError = require('../utils/appError');
const crypto = require('crypto');

class SaleRepository {
  async createWithItems(data, items, newCustomerData = null) {
    return prisma.$transaction(async (tx) => {
      // 0. Verify Stock in batch
      const productIds = items.map(i => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      const productMap = new Map(products.map(p => [p.id, p]));

      for (const item of items) {
        const prod = productMap.get(item.productId);
        if (!prod || prod.currentStock < item.quantity) {
          throw new AppError("Insufficient stock for product " + (prod ? prod.name : item.productId), 400);
        }
      }

      // 0.5 Create new customer inline if provided
      let customerId = data.customerId || null;
      if (!customerId && newCustomerData && newCustomerData.name) {
        const createdCust = await tx.customer.create({
          data: {
            name: newCustomerData.name.trim(),
            phone: newCustomerData.phone ? newCustomerData.phone.trim() : null,
            email: newCustomerData.email ? newCustomerData.email.trim() : null,
            address: newCustomerData.address ? newCustomerData.address.trim() : null,
            outstandingBalance: 0
          }
        });
        customerId = createdCust.id;
      }

      const finalSaleData = {
        ...data,
        customerId
      };

      // 1. Create Sale and nested Items
      const sale = await tx.sale.create({
        data: {
          ...finalSaleData,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subTotal: item.quantity * item.unitPrice
            }))
          }
        },
        include: { items: true, customer: true }
      });

      // 2. Update Product Stock (Deduction)
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: {
              decrement: item.quantity
            }
          }
        });
      }

      // 3. Create Finance Payment entry if paid
      if (Number(sale.paidAmount) > 0) {
        await tx.payment.create({
          data: {
            referenceNo: 'PAY-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
            amount: sale.paidAmount,
            paymentMethod: sale.paymentMethod || 'CASH',
            note: sale.transactionRef ? `Payment via ${sale.paymentMethod} (Ref: ${sale.transactionRef})` : 'Sale Checkout Payment',
            saleId: sale.id,
            customerId: sale.customerId || null
          }
        });
      }

      // 4. Update Customer Outstanding Balance if sale is CREDIT or has dueAmount
      const dueAmount = Number(sale.dueAmount) > 0 ? Number(sale.dueAmount) : (sale.paymentMethod === 'CREDIT' ? Number(sale.grandTotal) : 0);
      if (sale.customerId && dueAmount > 0) {
        await tx.customer.update({
          where: { id: sale.customerId },
          data: {
            outstandingBalance: {
              increment: dueAmount
            }
          }
        });
      }

      // 5. Mark IncomingPayment as CLAIMED if transactionRef matches an unclaimed record
      if (sale.transactionRef) {
        const existingIncoming = await tx.incomingPayment.findFirst({
          where: { transactionRef: String(sale.transactionRef).trim() }
        });

        if (existingIncoming) {
          await tx.incomingPayment.update({
            where: { id: existingIncoming.id },
            data: {
              status: 'CLAIMED',
              saleId: sale.id
            }
          });
        }
      }

      return sale;
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }

  async findAll() {
    return prisma.sale.findMany({
      where: { deletedAt: null },
      include: {
        customer: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findById(id) {
    return prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        user: { select: { firstName: true, lastName: true } },
        items: { include: { product: true } },
        payments: true,
        incomingPayments: true
      }
    });
  }

  async softDelete(id) {
    return prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id },
        include: { items: true }
      });

      if (!sale) throw new AppError('Sale not found', 404);

      // Restore product stock (increment back)
      if (sale.items && sale.items.length > 0) {
        for (const item of sale.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              currentStock: {
                increment: item.quantity
              }
            }
          });
        }
      }

      return tx.sale.update({
        where: { id },
        data: { deletedAt: new Date() }
      });
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }

  async update(id, updateData, newItems) {
    return prisma.$transaction(async (tx) => {
      const oldSale = await tx.sale.findUnique({
        where: { id },
        include: { items: true }
      });

      if (!oldSale) throw new AppError('Sale not found', 404);

      // If new items provided, update stock diffs and items
      if (newItems && newItems.length > 0) {
        // 1. Revert old items stock (increment back)
        for (const item of oldSale.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { increment: item.quantity } }
          });
        }

        // 2. Delete old sale items
        await tx.saleItem.deleteMany({ where: { saleId: id } });

        // 3. Verify stock & create new items + decrement stock
        for (const item of newItems) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (!product || product.currentStock < item.quantity) {
            throw new AppError("Insufficient stock for product " + (product ? product.name : item.productId), 400);
          }

          await tx.saleItem.create({
            data: {
              saleId: id,
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subTotal: item.quantity * item.unitPrice
            }
          });

          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: item.quantity } }
          });
        }
      }

      return tx.sale.update({
        where: { id },
        data: updateData,
        include: { items: true }
      });
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }
}

module.exports = new SaleRepository();
