const prisma = require('../config/prisma');

class ExpenseCategoryRepository {
  async create(data) {
    return prisma.expenseCategory.create({ data });
  }

  async findAll() {
    return prisma.expenseCategory.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.expenseCategory.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.expenseCategory.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.expenseCategory.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new ExpenseCategoryRepository();