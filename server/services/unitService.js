const unitRepository = require('../repositories/unitRepository');
const AppError = require('../utils/appError');

class UnitService {
  async createUnit(data) {
    return unitRepository.create(data);
  }

  async getAllUnits() {
    return unitRepository.findAll();
  }

  async getUnitById(id) {
    const unit = await unitRepository.findById(Number(id));
    if (!unit || unit.deletedAt) {
      throw new AppError('Unit not found', 404);
    }
    return unit;
  }

  async updateUnit(id, data) {
    const unit = await this.getUnitById(id);
    return unitRepository.update(unit.id, data);
  }

  async deleteUnit(id) {
    const unit = await this.getUnitById(id);
    return unitRepository.softDelete(unit.id);
  }
}

module.exports = new UnitService();