const categoryRepository = require('../repositories/categoryRepository');
const AppError = require('../utils/appError');

class CategoryService {
  async createCategory(data) {
    return categoryRepository.create(data);
  }

  async getAllCategories() {
    return categoryRepository.findAll();
  }

  async getCategoryById(id) {
    const category = await categoryRepository.findById(Number(id));
    if (!category || category.deletedAt) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async updateCategory(id, data) {
    const category = await this.getCategoryById(id);
    return categoryRepository.update(category.id, data);
  }

  async deleteCategory(id) {
    const category = await this.getCategoryById(id);
    return categoryRepository.softDelete(category.id);
  }
}

module.exports = new CategoryService();
