const purchaseService = require('../services/purchaseService');
const ApiResponse = require('../utils/apiResponse');

exports.createPurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseService.createPurchase(req.body, req.user.id);
    return ApiResponse.success(res, 'Purchase created successfully', { data: purchase }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllPurchases = async (req, res, next) => {
  try {
    const purchases = await purchaseService.getAllPurchases();
    return ApiResponse.success(res, 'Purchases retrieved successfully', purchases);
  } catch (error) {
    next(error);
  }
};

exports.getPurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseService.getPurchaseById(req.params.id);
    return ApiResponse.success(res, 'Purchase retrieved successfully', { data: purchase });
  } catch (error) {
    next(error);
  }
};

exports.deletePurchase = async (req, res, next) => {
  try {
    await purchaseService.deletePurchase(req.params.id);
    return ApiResponse.success(res, 'Purchase deleted successfully');
  } catch (error) {
    next(error);
  }
};

exports.updatePurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseService.updatePurchase(req.params.id, req.body);
    return ApiResponse.success(res, 'Purchase updated successfully', { data: purchase });
  } catch (error) {
    next(error);
  }
};
