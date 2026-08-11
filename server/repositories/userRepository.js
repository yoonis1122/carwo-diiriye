const prisma = require('../config/prisma');

class UserRepository {
  async create(data) {
    return prisma.user.create({ data });
  }

  async findByEmail(email) {
    return prisma.user.findUnique({ 
      where: { email }, 
      include: { role: { include: { permissions: true } } } 
    });
  }

  async findById(id) {
    return prisma.user.findUnique({ 
      where: { id }, 
      include: { role: { include: { permissions: true } } } 
    });
  }

  async findAll(skip, take, search) {
    const where = { deletedAt: null };
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take, include: { role: true } }),
      prisma.user.count({ where })
    ]);
    return { users, total };
  }

  async update(id, data) {
    return prisma.user.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new UserRepository();
