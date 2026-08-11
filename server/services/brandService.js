const brandRepository = require('../repositories/brandRepository');
const AppError = require('../utils/appError');

class BrandService {
  async createBrand(data) {
    return brandRepository.create(data);
  }

  async getAllBrands() {
    return brandRepository.findAll();
  }

  async getBrandById(id) {
    const brand = await brandRepository.findById(Number(id));
    if (!brand || brand.deletedAt) {
      throw new AppError('Brand not found', 404);
    }
    return brand;
  }

  async updateBrand(id, data) {
    const brand = await this.getBrandById(id);
    return brandRepository.update(brand.id, data);
  }

  async deleteBrand(id) {
    const brand = await this.getBrandById(id);
    return brandRepository.softDelete(brand.id);
  }
}

module.exports = new BrandService();