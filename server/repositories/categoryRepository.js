const prisma = require('../config/prisma');

class CategoryRepository {
  async create(data) {
    return prisma.category.create({ data });
  }

  async findAll() {
    return prisma.category.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.category.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.category.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.category.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new CategoryRepository();
