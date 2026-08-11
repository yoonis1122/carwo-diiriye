const prisma = require('../config/prisma');

class UnitRepository {
  async create(data) {
    return prisma.unit.create({ data });
  }

  async findAll() {
    return prisma.unit.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.unit.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.unit.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.unit.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new UnitRepository();