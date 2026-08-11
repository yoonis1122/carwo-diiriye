const categoryService = require('../services/categoryService');
const ApiResponse = require('../utils/apiResponse');

exports.createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);
    return ApiResponse.success(res, 'Category created successfully', { category }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    return ApiResponse.success(res, 'Categories retrieved successfully', { categories });
  } catch (error) {
    next(error);
  }
};

exports.getCategory = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    return ApiResponse.success(res, 'Category retrieved successfully', { category });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body);
    return ApiResponse.success(res, 'Category updated successfully', { category });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    await categoryService.deleteCategory(req.params.id);
    return ApiResponse.success(res, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
};
