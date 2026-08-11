const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/appError');

class ProductService {
  async createProduct(data) {
    return productRepository.create(data);
  }

  async getAllProducts() {
    return productRepository.findAll();
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product || product.deletedAt) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async updateProduct(id, data) {
    const product = await this.getProductById(id);
    return productRepository.update(product.id, data);
  }

  async deleteProduct(id) {
    const product = await this.getProductById(id);
    return productRepository.softDelete(product.id);
  }
}

module.exports = new ProductService();
