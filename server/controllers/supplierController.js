const supplierService = require('../services/supplierService');
const ApiResponse = require('../utils/apiResponse');

exports.createSupplier = async (req, res, next) => {
  try {
    const item = await supplierService.createSupplier(req.body);
    return ApiResponse.success(res, 'Supplier created successfully', { data: item }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllSuppliers = async (req, res, next) => {
  try {
    const items = await supplierService.getAllSuppliers();
    return ApiResponse.success(res, 'Suppliers retrieved successfully', { data: items });
  } catch (error) {
    next(error);
  }
};

exports.getSupplier = async (req, res, next) => {
  try {
    const item = await supplierService.getSupplierById(req.params.id);
    return ApiResponse.success(res, 'Supplier retrieved successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.updateSupplier = async (req, res, next) => {
  try {
    const item = await supplierService.updateSupplier(req.params.id, req.body);
    return ApiResponse.success(res, 'Supplier updated successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteSupplier = async (req, res, next) => {
  try {
    await supplierService.deleteSupplier(req.params.id);
    return ApiResponse.success(res, 'Supplier deleted successfully');
  } catch (error) {
    next(error);
  }
};