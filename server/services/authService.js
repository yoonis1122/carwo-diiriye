const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/appError');

class AuthService {
  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    
    if (!user || user.deletedAt) {
      throw new AppError('Invalid email or password', 401);
    }
    
    if (!user.status) {
      throw new AppError('Your account has been deactivated', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = jwt.sign(
      { id: user.id, role: user.role.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // remove password from response
    delete user.password;
    
    return { user, token };
  }

  async registerAdmin(data) {
    // In a real scenario, this would be restricted, but for initial setup:
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    
    // We assume roleId 1 is Admin. In a real scenario, role seeding is required.
    const newUser = await userRepository.create({
      ...data,
      password: hashedPassword,
      roleId: 1
    });

    delete newUser.password;
    return newUser;
  }

  async resetPassword(email, newPassword) {
    if (!email || !newPassword) {
      throw new AppError('Email and new password are required', 400);
    }
    const user = await userRepository.findByEmail(email.trim().toLowerCase());
    if (!user || user.deletedAt) {
      throw new AppError('User not found with this email', 404);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await userRepository.update(user.id, { password: hashedPassword });

    return { message: 'Password reset successfully' };
  }
}

module.exports = new AuthService();
