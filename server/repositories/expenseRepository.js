const prisma = require('../config/prisma');

class ExpenseRepository {
  async create(data) {
    return prisma.expense.create({ data });
  }

  async findAll() {
    return prisma.expense.findMany({
      where: { deletedAt: null },
      include: {
        category: true,
        user: { select: { id: true, firstName: true, lastName: true } }
      }
    });
  }

  async findById(id) {
    return prisma.expense.findUnique({
      where: { id },
      include: { category: true }
    });
  }

  async update(id, data) {
    return prisma.expense.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.expense.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new ExpenseRepository();
