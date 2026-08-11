const prisma = require('../config/prisma');

class WarehouseRepository {
  async create(data) {
    return prisma.warehouse.create({ data });
  }

  async findAll() {
    return prisma.warehouse.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.warehouse.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.warehouse.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.warehouse.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new WarehouseRepository();