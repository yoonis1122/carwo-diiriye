const bcrypt = require('bcrypt');
const userRepository = require('../repositories/userRepository');
const prisma = require('../config/prisma');
const AppError = require('../utils/appError');

class UserService {
  async getAllUsers(page = 1, limit = 10, search = '') {
    const skip = (page - 1) * limit;
    const take = parseInt(limit, 10);
    const { users, total } = await userRepository.findAll(skip, take, search);

    // Remove sensitive fields
    const sanitizedUsers = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return {
      users: sanitizedUsers,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: take,
        totalPages: Math.ceil(total / take)
      }
    };
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user || user.deletedAt) {
      throw new AppError('User not found', 404);
    }
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async createUser(data) {
    if (!data.firstName || !data.firstName.trim()) {
      throw new AppError('First Name is required (Magaca waa qasab)', 400);
    }
    if (!data.lastName || !data.lastName.trim()) {
      throw new AppError('Last Name is required (Magaca aabahaa waa qasab)', 400);
    }
    if (!data.email || !data.email.trim()) {
      throw new AppError('Email is required (Email-ka waa qasab)', 400);
    }
    if (!data.password || !data.password.trim()) {
      throw new AppError('Password is required (Password-ka waa qasab)', 400);
    }

    const existingUser = await userRepository.findByEmail(data.email.trim());
    if (existingUser && !existingUser.deletedAt) {
      throw new AppError('Email is already registered', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    
    const newUser = await userRepository.create({
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      password: hashedPassword,
      phone: data.phone ? data.phone.trim() : null,
      roleId: parseInt(data.roleId, 10),
      status: data.status !== undefined ? Boolean(data.status) : true,
    });

    const userWithRole = await userRepository.findById(newUser.id);
    const { password, ...userWithoutPassword } = userWithRole;
    return userWithoutPassword;
  }

  async updateUser(id, data) {
    const existingUser = await userRepository.findById(id);
    if (!existingUser || existingUser.deletedAt) {
      throw new AppError('User not found', 404);
    }

    if (data.firstName !== undefined && !data.firstName.trim()) {
      throw new AppError('First Name cannot be empty (Magaca ma noqon karo faan-fano)', 400);
    }
    if (data.lastName !== undefined && !data.lastName.trim()) {
      throw new AppError('Last Name cannot be empty (Magaca aabahaa ma noqon karo faan-fano)', 400);
    }
    if (data.email !== undefined && !data.email.trim()) {
      throw new AppError('Email cannot be empty (Email-ka ma noqon karo faan-fano)', 400);
    }

    if (data.email && data.email.trim() !== existingUser.email) {
      const emailCheck = await userRepository.findByEmail(data.email.trim());
      if (emailCheck && emailCheck.id !== id && !emailCheck.deletedAt) {
        throw new AppError('Email is already in use by another user', 400);
      }
    }

    const updateData = { ...data };
    if (updateData.firstName) updateData.firstName = updateData.firstName.trim();
    if (updateData.lastName) updateData.lastName = updateData.lastName.trim();
    if (updateData.email) updateData.email = updateData.email.trim();
    if (updateData.phone) updateData.phone = updateData.phone.trim();

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    } else {
      delete updateData.password;
    }

    if (updateData.roleId) {
      updateData.roleId = parseInt(updateData.roleId, 10);
    }

    if (updateData.status !== undefined) {
      updateData.status = Boolean(updateData.status);
    }

    const updatedUser = await userRepository.update(id, updateData);
    const userWithRole = await userRepository.findById(updatedUser.id);
    const { password, ...userWithoutPassword } = userWithRole;
    return userWithoutPassword;
  }

  async deleteUser(id) {
    const existingUser = await userRepository.findById(id);
    if (!existingUser || existingUser.deletedAt) {
      throw new AppError('User not found', 404);
    }

    await userRepository.softDelete(id);
    return true;
  }

  async getRoles() {
    const roles = await prisma.role.findMany({
      where: { deletedAt: null },
      orderBy: { id: 'asc' }
    });
    return roles;
  }
}

module.exports = new UserService();
