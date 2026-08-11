const authService = require('../services/authService');
const ApiResponse = require('../utils/apiResponse');

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    return ApiResponse.success(res, 'Login successful', { user, token });
  } catch (error) {
    next(error);
  }
};

exports.registerInitialAdmin = async (req, res, next) => {
  try {
    const user = await authService.registerAdmin(req.body);
    return ApiResponse.success(res, 'Admin created successfully', { user }, 201);
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    const result = await authService.resetPassword(email, newPassword);
    return ApiResponse.success(res, 'Password reset successfully', result);
  } catch (error) {
    next(error);
  }
};
