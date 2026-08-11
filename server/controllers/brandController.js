const brandService = require('../services/brandService');
const ApiResponse = require('../utils/apiResponse');

exports.createBrand = async (req, res, next) => {
  try {
    const brand = await brandService.createBrand(req.body);
    return ApiResponse.success(res, 'Brand created successfully', { brand }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllBrands = async (req, res, next) => {
  try {
    const brands = await brandService.getAllBrands();
    return ApiResponse.success(res, 'Brands retrieved successfully', { brands });
  } catch (error) {
    next(error);
  }
};

exports.getBrand = async (req, res, next) => {
  try {
    const brand = await brandService.getBrandById(req.params.id);
    return ApiResponse.success(res, 'Brand retrieved successfully', { brand });
  } catch (error) {
    next(error);
  }
};

exports.updateBrand = async (req, res, next) => {
  try {
    const brand = await brandService.updateBrand(req.params.id, req.body);
    return ApiResponse.success(res, 'Brand updated successfully', { brand });
  } catch (error) {
    next(error);
  }
};

exports.deleteBrand = async (req, res, next) => {
  try {
    await brandService.deleteBrand(req.params.id);
    return ApiResponse.success(res, 'Brand deleted successfully');
  } catch (error) {
    next(error);
  }
};