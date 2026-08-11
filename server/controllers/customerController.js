const customerService = require('../services/customerService');
const ApiResponse = require('../utils/apiResponse');

exports.createCustomer = async (req, res, next) => {
  try {
    const item = await customerService.createCustomer(req.body);
    return ApiResponse.success(res, 'Customer created successfully', { data: item }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllCustomers = async (req, res, next) => {
  try {
    const items = await customerService.getAllCustomers();
    return ApiResponse.success(res, 'Customers retrieved successfully', { data: items });
  } catch (error) {
    next(error);
  }
};

exports.getCustomer = async (req, res, next) => {
  try {
    const item = await customerService.getCustomerById(req.params.id);
    return ApiResponse.success(res, 'Customer retrieved successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.updateCustomer = async (req, res, next) => {
  try {
    const item = await customerService.updateCustomer(req.params.id, req.body);
    return ApiResponse.success(res, 'Customer updated successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteCustomer = async (req, res, next) => {
  try {
    await customerService.deleteCustomer(req.params.id);
    return ApiResponse.success(res, 'Customer deleted successfully');
  } catch (error) {
    next(error);
  }
};