const expenseService = require('../services/expenseService');
const ApiResponse = require('../utils/apiResponse');

exports.createExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.createExpense(req.body, req.user.id);
    return ApiResponse.success(res, 'Expense created successfully', { data: expense }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllExpenses = async (req, res, next) => {
  try {
    const expenses = await expenseService.getAllExpenses();
    return ApiResponse.success(res, 'Expenses retrieved successfully', { data: expenses });
  } catch (error) {
    next(error);
  }
};

exports.getExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.getExpenseById(req.params.id);
    return ApiResponse.success(res, 'Expense retrieved successfully', { data: expense });
  } catch (error) {
    next(error);
  }
};

exports.updateExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.updateExpense(req.params.id, req.body);
    return ApiResponse.success(res, 'Expense updated successfully', { data: expense });
  } catch (error) {
    next(error);
  }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    await expenseService.deleteExpense(req.params.id);
    return ApiResponse.success(res, 'Expense deleted successfully');
  } catch (error) {
    next(error);
  }
};
