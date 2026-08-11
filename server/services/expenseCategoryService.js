const expenseCategoryRepository = require('../repositories/expenseCategoryRepository');
const AppError = require('../utils/appError');

class ExpenseCategoryService {
  async createExpenseCategory(data) {
    return expenseCategoryRepository.create(data);
  }

  async getAllExpenseCategorys() {
    return expenseCategoryRepository.findAll();
  }

  async getExpenseCategoryById(id) {
    // For string IDs (UUIDs) or Ints. We handle both: if it's Int, Number(id) is needed. 
    // Customer/Supplier use UUID (string). ExpenseCategory uses Int.
    // Let's just pass id directly if it's UUID, or convert if it's Int.
    const isInt = 'ExpenseCategory' === 'ExpenseCategory';
    const parsedId = isInt ? Number(id) : id;
    const item = await expenseCategoryRepository.findById(parsedId);
    if (!item || item.deletedAt) {
      throw new AppError('ExpenseCategory not found', 404);
    }
    return item;
  }

  async updateExpenseCategory(id, data) {
    const item = await this.getExpenseCategoryById(id);
    return expenseCategoryRepository.update(item.id, data);
  }

  async deleteExpenseCategory(id) {
    const item = await this.getExpenseCategoryById(id);
    return expenseCategoryRepository.softDelete(item.id);
  }
}

module.exports = new ExpenseCategoryService();