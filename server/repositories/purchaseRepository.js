const prisma = require('../config/prisma');

class PurchaseRepository {
  async createWithItems(data, items) {
    return prisma.$transaction(async (tx) => {
      // 1. Create Purchase and nested Items
      const purchase = await tx.purchase.create({
        data: {
          ...data,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitCost: item.unitCost,
              subTotal: item.quantity * item.unitCost
            }))
          }
        },
        include: { items: true }
      });

      // 2. Update Product Stock (Restocking)
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: {
              increment: item.quantity
            }
          }
        });
      }

      // 3. Update Supplier Outstanding Balance (if dueAmount changes balance)
      if (data.supplierId && Number(data.dueAmount) !== 0) {
        await tx.supplier.update({
          where: { id: data.supplierId },
          data: {
            outstandingBalance: {
              increment: Number(data.dueAmount)
            }
          }
        });
      }

      return purchase;
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }

  async findAll() {
    return prisma.purchase.findMany({
      where: { deletedAt: null },
      include: {
        supplier: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
        items: { include: { product: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findById(id) {
    return prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: { select: { firstName: true, lastName: true } },
        items: { include: { product: true } },
        payments: true
      }
    });
  }

  async softDelete(id) {
    return prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.findUnique({ where: { id }, include: { items: true } });
      if (!purchase) throw new Error('Purchase not found');

      // Revert stock
      if (purchase.items) {
        for (const item of purchase.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: item.quantity } }
          });
        }
      }

      // Revert supplier balance if purchase was unpaid/partial
      if (purchase.supplierId && Number(purchase.dueAmount) > 0) {
        await tx.supplier.update({
          where: { id: purchase.supplierId },
          data: { outstandingBalance: { decrement: Number(purchase.dueAmount) } }
        });
      }

      return tx.purchase.update({ where: { id }, data: { deletedAt: new Date() } });
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }

  async update(id, data, newItems) {
    return prisma.$transaction(async (tx) => {
      const oldPurchase = await tx.purchase.findUnique({ where: { id }, include: { items: true } });
      if (!oldPurchase) throw new Error('Purchase not found');

      // 1. If new items provided, update stock diffs and items
      if (newItems && newItems.length > 0) {
        // Revert old items stock
        for (const item of oldPurchase.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { decrement: item.quantity } }
          });
        }
        // Delete old items
        await tx.purchaseItem.deleteMany({ where: { purchaseId: id } });
        
        // Create new items and apply stock
        for (const item of newItems) {
          await tx.purchaseItem.create({
            data: {
              purchaseId: id,
              productId: item.productId,
              quantity: item.quantity,
              unitCost: item.unitCost,
              subTotal: item.quantity * item.unitCost
            }
          });
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: { increment: item.quantity } }
          });
        }
      }

      // 2. Adjust supplier balance if dueAmount changed
      if (data.dueAmount !== undefined && oldPurchase.supplierId) {
        const diff = Number(data.dueAmount) - Number(oldPurchase.dueAmount);
        if (diff !== 0) {
          await tx.supplier.update({
            where: { id: oldPurchase.supplierId },
            data: { outstandingBalance: { increment: diff } }
          });
        }
      }

      return tx.purchase.update({
        where: { id },
        data,
        include: { items: true }
      });
    }, {
      maxWait: 10000,
      timeout: 30000
    });
  }
}

module.exports = new PurchaseRepository();
