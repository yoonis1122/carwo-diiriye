const prisma = require('../config/prisma');

class BrandRepository {
  async create(data) {
    return prisma.brand.create({ data });
  }

  async findAll() {
    return prisma.brand.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.brand.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.brand.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.brand.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new BrandRepository();