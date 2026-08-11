const prisma = require("../config/prisma");

class ProductRepository {
  async create(data) {
    return prisma.product.create({ data });
  }

  async findAll() {
    return prisma.product.findMany({
      where: { deletedAt: null },
      include: {
        category: true,
        brand: true,
        unit: true,
        warehouse: true,
      },
    });
  }

  async findById(id) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        unit: true,
        warehouse: true,
      },
    });
  }

  async update(id, data) {
    return prisma.product.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

module.exports = new ProductRepository();
