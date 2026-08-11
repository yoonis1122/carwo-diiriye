const userService = require('../services/userService');
const uploadService = require('../services/uploadService');
const ApiResponse = require('../utils/apiResponse');

exports.getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const result = await userService.getAllUsers(page, limit, search);
    return ApiResponse.success(res, 'Users retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return ApiResponse.success(res, 'User retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    let userData = { ...req.body };
    if (req.file) {
      const uploadResult = await uploadService.uploadFile(req.file, 'users', 'avatars');
      userData = { ...userData, ...uploadResult };
    }

    const user = await userService.createUser(userData);
    return ApiResponse.success(res, 'User created successfully', user, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    let userData = { ...req.body };
    if (req.file) {
      const uploadResult = await uploadService.uploadFile(req.file, 'users', 'avatars');
      userData = { ...userData, ...uploadResult };
    }

    const user = await userService.updateUser(req.params.id, userData);
    return ApiResponse.success(res, 'User updated successfully', user);
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    return ApiResponse.success(res, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

exports.getRoles = async (req, res, next) => {
  try {
    const roles = await userService.getRoles();
    return ApiResponse.success(res, 'Roles retrieved successfully', roles);
  } catch (error) {
    next(error);
  }
};

exports.updateProfileAvatar = async (req, res, next) => {
  try {
    const userId = req.user.id;
    if (!req.file) {
      return ApiResponse.error(res, 'No avatar image provided', 400);
    }
    const uploadResult = await uploadService.uploadFile(req.file, 'users', 'avatars');
    const user = await userService.updateUser(userId, uploadResult);
    return ApiResponse.success(res, 'Profile avatar updated successfully', user);
  } catch (error) {
    next(error);
  }
};
