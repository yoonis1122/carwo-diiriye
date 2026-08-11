const unitService = require('../services/unitService');
const ApiResponse = require('../utils/apiResponse');

exports.createUnit = async (req, res, next) => {
  try {
    const unit = await unitService.createUnit(req.body);
    return ApiResponse.success(res, 'Unit created successfully', { unit }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllUnits = async (req, res, next) => {
  try {
    const units = await unitService.getAllUnits();
    return ApiResponse.success(res, 'Units retrieved successfully', { units });
  } catch (error) {
    next(error);
  }
};

exports.getUnit = async (req, res, next) => {
  try {
    const unit = await unitService.getUnitById(req.params.id);
    return ApiResponse.success(res, 'Unit retrieved successfully', { unit });
  } catch (error) {
    next(error);
  }
};

exports.updateUnit = async (req, res, next) => {
  try {
    const unit = await unitService.updateUnit(req.params.id, req.body);
    return ApiResponse.success(res, 'Unit updated successfully', { unit });
  } catch (error) {
    next(error);
  }
};

exports.deleteUnit = async (req, res, next) => {
  try {
    await unitService.deleteUnit(req.params.id);
    return ApiResponse.success(res, 'Unit deleted successfully');
  } catch (error) {
    next(error);
  }
};