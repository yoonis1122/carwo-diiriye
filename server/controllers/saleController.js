const saleService = require('../services/saleService');
const ApiResponse = require('../utils/apiResponse');

exports.createSale = async (req, res, next) => {
  try {
    const sale = await saleService.createSale(req.body, req.user.id);
    return ApiResponse.success(res, 'Sale created successfully', { data: sale }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllSales = async (req, res, next) => {
  try {
    const sales = await saleService.getAllSales();
    return ApiResponse.success(res, 'Sales retrieved successfully', { data: sales });
  } catch (error) {
    next(error);
  }
};

exports.getSale = async (req, res, next) => {
  try {
    const sale = await saleService.getSaleById(req.params.id);
    return ApiResponse.success(res, 'Sale retrieved successfully', { data: sale });
  } catch (error) {
    next(error);
  }
};

exports.deleteSale = async (req, res, next) => {
  try {
    await saleService.deleteSale(req.params.id);
    return ApiResponse.success(res, 'Sale deleted successfully');
  } catch (error) {
    next(error);
  }
};

exports.updateSale = async (req, res, next) => {
  try {
    const sale = await saleService.updateSale(req.params.id, req.body);
    return ApiResponse.success(res, 'Sale updated successfully', { data: sale });
  } catch (error) {
    next(error);
  }
};
