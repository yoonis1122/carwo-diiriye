const warehouseRepository = require('../repositories/warehouseRepository');
const AppError = require('../utils/appError');

class WarehouseService {
  async createWarehouse(data) {
    return warehouseRepository.create(data);
  }

  async getAllWarehouses() {
    return warehouseRepository.findAll();
  }

  async getWarehouseById(id) {
    const warehouse = await warehouseRepository.findById(Number(id));
    if (!warehouse || warehouse.deletedAt) {
      throw new AppError('Warehouse not found', 404);
    }
    return warehouse;
  }

  async updateWarehouse(id, data) {
    const warehouse = await this.getWarehouseById(id);
    return warehouseRepository.update(warehouse.id, data);
  }

  async deleteWarehouse(id) {
    const warehouse = await this.getWarehouseById(id);
    return warehouseRepository.softDelete(warehouse.id);
  }
}

module.exports = new WarehouseService();