const supplierRepository = require('../repositories/supplierRepository');
const AppError = require('../utils/appError');

class SupplierService {
  async createSupplier(data) {
    const cleanData = {
      ...data,
      email: data.email && data.email.trim() !== '' ? data.email.trim() : null,
      phone: data.phone && data.phone.trim() !== '' ? data.phone.trim() : null,
      companyName: data.companyName && data.companyName.trim() !== '' ? data.companyName.trim() : null,
      address: data.address && data.address.trim() !== '' ? data.address.trim() : null,
    };
    return supplierRepository.create(cleanData);
  }

  async getAllSuppliers() {
    return supplierRepository.findAll();
  }

  async getSupplierById(id) {
    const item = await supplierRepository.findById(id);
    if (!item || item.deletedAt) {
      throw new AppError('Supplier not found', 404);
    }
    return item;
  }

  async updateSupplier(id, data) {
    const item = await this.getSupplierById(id);
    const cleanData = {
      ...data,
      email: data.email && data.email.trim() !== '' ? data.email.trim() : null,
      phone: data.phone && data.phone.trim() !== '' ? data.phone.trim() : null,
      companyName: data.companyName && data.companyName.trim() !== '' ? data.companyName.trim() : null,
      address: data.address && data.address.trim() !== '' ? data.address.trim() : null,
    };
    return supplierRepository.update(item.id, cleanData);
  }

  async deleteSupplier(id) {
    const item = await this.getSupplierById(id);
    return supplierRepository.softDelete(item.id);
  }
}

module.exports = new SupplierService();