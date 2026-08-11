const expenseCategoryService = require('../services/expenseCategoryService');
const ApiResponse = require('../utils/apiResponse');

exports.createExpenseCategory = async (req, res, next) => {
  try {
    const item = await expenseCategoryService.createExpenseCategory(req.body);
    return ApiResponse.success(res, 'ExpenseCategory created successfully', { data: item }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllExpenseCategorys = async (req, res, next) => {
  try {
    const items = await expenseCategoryService.getAllExpenseCategorys();
    return ApiResponse.success(res, 'ExpenseCategorys retrieved successfully', { data: items });
  } catch (error) {
    next(error);
  }
};

exports.getExpenseCategory = async (req, res, next) => {
  try {
    const item = await expenseCategoryService.getExpenseCategoryById(req.params.id);
    return ApiResponse.success(res, 'ExpenseCategory retrieved successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.updateExpenseCategory = async (req, res, next) => {
  try {
    const item = await expenseCategoryService.updateExpenseCategory(req.params.id, req.body);
    return ApiResponse.success(res, 'ExpenseCategory updated successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteExpenseCategory = async (req, res, next) => {
  try {
    await expenseCategoryService.deleteExpenseCategory(req.params.id);
    return ApiResponse.success(res, 'ExpenseCategory deleted successfully');
  } catch (error) {
    next(error);
  }
};