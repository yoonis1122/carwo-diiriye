const warehouseService = require('../services/warehouseService');
const ApiResponse = require('../utils/apiResponse');

exports.createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.createWarehouse(req.body);
    return ApiResponse.success(res, 'Warehouse created successfully', { warehouse }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllWarehouses = async (req, res, next) => {
  try {
    const warehouses = await warehouseService.getAllWarehouses();
    return ApiResponse.success(res, 'Warehouses retrieved successfully', { warehouses });
  } catch (error) {
    next(error);
  }
};

exports.getWarehouse = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.getWarehouseById(req.params.id);
    return ApiResponse.success(res, 'Warehouse retrieved successfully', { warehouse });
  } catch (error) {
    next(error);
  }
};

exports.updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await warehouseService.updateWarehouse(req.params.id, req.body);
    return ApiResponse.success(res, 'Warehouse updated successfully', { warehouse });
  } catch (error) {
    next(error);
  }
};

exports.deleteWarehouse = async (req, res, next) => {
  try {
    await warehouseService.deleteWarehouse(req.params.id);
    return ApiResponse.success(res, 'Warehouse deleted successfully');
  } catch (error) {
    next(error);
  }
};