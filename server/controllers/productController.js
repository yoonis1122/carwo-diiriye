const productService = require('../services/productService');
const uploadService = require('../services/uploadService');
const ApiResponse = require('../utils/apiResponse');

const cleanProductData = (data) => {
  const cleaned = { ...data };
  
  if (cleaned.categoryId) cleaned.categoryId = Number(cleaned.categoryId);
  if (cleaned.unitId) cleaned.unitId = Number(cleaned.unitId);
  if (cleaned.warehouseId) cleaned.warehouseId = Number(cleaned.warehouseId);
  
  if (cleaned.brandId && cleaned.brandId !== '' && cleaned.brandId !== 'null') {
    cleaned.brandId = Number(cleaned.brandId);
  } else {
    delete cleaned.brandId;
  }

  if (cleaned.purchasePrice !== undefined && cleaned.purchasePrice !== '') {
    cleaned.purchasePrice = Number(cleaned.purchasePrice);
  }
  if (cleaned.sellingPrice !== undefined && cleaned.sellingPrice !== '') {
    cleaned.sellingPrice = Number(cleaned.sellingPrice);
  }
  if (cleaned.wholesalePrice !== undefined && cleaned.wholesalePrice !== '' && cleaned.wholesalePrice !== 'null') {
    cleaned.wholesalePrice = Number(cleaned.wholesalePrice);
  } else {
    delete cleaned.wholesalePrice;
  }

  if (cleaned.currentStock !== undefined && cleaned.currentStock !== '') {
    cleaned.currentStock = Number(cleaned.currentStock);
  } else {
    cleaned.currentStock = 0;
  }

  if (cleaned.minimumStock !== undefined && cleaned.minimumStock !== '') {
    cleaned.minimumStock = Number(cleaned.minimumStock);
  } else {
    cleaned.minimumStock = 0;
  }

  if (cleaned.tax !== undefined && cleaned.tax !== '' && cleaned.tax !== null) {
    cleaned.tax = Number(cleaned.tax);
  } else {
    cleaned.tax = 0;
  }

  if (!cleaned.barcode || cleaned.barcode === '' || cleaned.barcode === 'null') delete cleaned.barcode;
  if (!cleaned.imageUrl || cleaned.imageUrl === '' || cleaned.imageUrl === 'null') delete cleaned.imageUrl;
  if (!cleaned.description || cleaned.description === '' || cleaned.description === 'null') delete cleaned.description;

  return cleaned;
};

exports.createProduct = async (req, res, next) => {
  try {
    let productData = cleanProductData(req.body);

    if (req.file) {
      const uploadResult = await uploadService.uploadFile(req.file, 'products', 'product-images');
      productData = { ...productData, ...uploadResult };
    }

    const product = await productService.createProduct(productData);
    return ApiResponse.success(res, 'Product created successfully', { product }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    return ApiResponse.success(res, 'Products retrieved successfully', { products });
  } catch (error) {
    next(error);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return ApiResponse.success(res, 'Product retrieved successfully', { product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    let productData = cleanProductData(req.body);

    if (req.file) {
      const uploadResult = await uploadService.uploadFile(req.file, 'products', 'product-images');
      productData = { ...productData, ...uploadResult };
    }

    const product = await productService.updateProduct(req.params.id, productData);
    return ApiResponse.success(res, 'Product updated successfully', { product });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    return ApiResponse.success(res, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};
