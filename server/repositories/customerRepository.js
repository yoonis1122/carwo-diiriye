const prisma = require('../config/prisma');

class CustomerRepository {
  async create(data) {
    return prisma.customer.create({ data });
  }

  async findAll() {
    return prisma.customer.findMany({
      where: { deletedAt: null },
      include: {
        sales: {
          where: { deletedAt: null },
          select: {
            id: true,
            referenceNo: true,
            grandTotal: true,
            discount: true,
            taxAmount: true,
            paidAmount: true,
            dueAmount: true,
            paymentStatus: true,
            paymentMethod: true,
            createdAt: true,
            items: {
              include: {
                product: { select: { name: true } }
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findById(id) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        sales: {
          where: { deletedAt: null },
          include: {
            items: { include: { product: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });
  }

  async update(id, data) {
    return prisma.customer.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new CustomerRepository();