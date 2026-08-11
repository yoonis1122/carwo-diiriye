const prisma = require('../config/prisma');

class SupplierRepository {
  async create(data) {
    return prisma.supplier.create({ data });
  }

  async findAll() {
    return prisma.supplier.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.supplier.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.supplier.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.supplier.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new SupplierRepository();