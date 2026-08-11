const expenseRepository = require('../repositories/expenseRepository');
const AppError = require('../utils/appError');
const crypto = require('crypto');

class ExpenseService {
  async createExpense(data, userId) {
    data.userId = userId;
    // Generate a reference number
    data.referenceNo = 'EXP-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
    return expenseRepository.create(data);
  }

  async getAllExpenses() {
    return expenseRepository.findAll();
  }

  async getExpenseById(id) {
    const expense = await expenseRepository.findById(id);
    if (!expense || expense.deletedAt) {
      throw new AppError('Expense not found', 404);
    }
    return expense;
  }

  async updateExpense(id, data) {
    const expense = await this.getExpenseById(id);
    return expenseRepository.update(expense.id, data);
  }

  async deleteExpense(id) {
    const expense = await this.getExpenseById(id);
    return expenseRepository.softDelete(expense.id);
  }
}

module.exports = new ExpenseService();
