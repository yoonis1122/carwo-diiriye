const customerRepository = require('../repositories/customerRepository');
const AppError = require('../utils/appError');

class CustomerService {
  async createCustomer(data) {
    const cleanData = {
      ...data,
      email: data.email && data.email.trim() !== '' ? data.email.trim() : null,
      phone: data.phone && data.phone.trim() !== '' ? data.phone.trim() : null,
      address: data.address && data.address.trim() !== '' ? data.address.trim() : null,
    };
    return customerRepository.create(cleanData);
  }

  async getAllCustomers() {
    return customerRepository.findAll();
  }

  async getCustomerById(id) {
    const item = await customerRepository.findById(id);
    if (!item || item.deletedAt) {
      throw new AppError('Customer not found', 404);
    }
    return item;
  }

  async updateCustomer(id, data) {
    const item = await this.getCustomerById(id);
    const cleanData = {
      ...data,
      email: data.email && data.email.trim() !== '' ? data.email.trim() : null,
      phone: data.phone && data.phone.trim() !== '' ? data.phone.trim() : null,
      address: data.address && data.address.trim() !== '' ? data.address.trim() : null,
    };
    return customerRepository.update(item.id, cleanData);
  }

  async deleteCustomer(id) {
    const item = await this.getCustomerById(id);
    return customerRepository.softDelete(item.id);
  }
}

module.exports = new CustomerService();