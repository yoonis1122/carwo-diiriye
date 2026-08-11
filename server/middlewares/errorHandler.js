const ApiResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  // Log internal error for server console debugging
  console.error('SERVER ERROR LOG:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred. Please try again later.';

  const isPrismaInitError = err.name === 'PrismaClientInitializationError';
  const isPrismaValidationError = err.name === 'PrismaClientValidationError';
  const isDbConnectionError = 
    isPrismaInitError ||
    (err.message && (
      err.message.includes('ENOTFOUND') ||
      err.message.includes('ECONNREFUSED') ||
      err.message.includes('tenant/user') ||
      err.message.includes('Error querying the database') ||
      err.message.includes('Can\'t reach database server') ||
      err.message.includes('Invalid `prisma.')
    )) ||
    ['P1000', 'P1001', 'P1002', 'P1003', 'P1008', 'P1017'].includes(err.code);

  if (isDbConnectionError) {
    statusCode = 503;
    message = 'Database connection error. Please verify the database server is running and reachable.';
  } else if (err.code === 'P2002') {
    statusCode = 400;
    const target = err.meta?.target;
    let field = 'Field';
    if (Array.isArray(target)) {
      field = target.join(', ');
    } else if (typeof target === 'string') {
      field = target;
    }

    const fieldLower = field.toLowerCase();
    if (fieldLower.includes('phone')) {
      message = 'This phone number is already registered.';
    } else if (fieldLower.includes('email')) {
      message = 'This email address is already registered.';
    } else if (fieldLower.includes('name')) {
      message = 'This name already exists.';
    } else if (fieldLower.includes('sku')) {
      message = 'This SKU already exists.';
    } else if (fieldLower.includes('barcode')) {
      message = 'This Barcode already exists.';
    } else {
      message = `This ${field} already exists. Please use a unique value.`;
    }
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'The requested record was not found.';
  } else if (err.code === 'P2003' || err.code === 'P2014') {
    statusCode = 400;
    message = 'Cannot modify or delete this record because it is referenced by other data.';
  } else if (isPrismaValidationError) {
    statusCode = 400;
    message = 'Invalid input data. Please check your form details and try again.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired or invalid token. Please sign in again.';
  } else if (message.includes('Invalid `prisma.') || message.includes('\\server\\') || message.includes('/server/')) {
    // Mask any remaining unhandled Prisma or internal code traces
    statusCode = 500;
    message = 'An error occurred while processing your request. Please try again.';
  }

  return ApiResponse.error(res, message, err.errors || null, statusCode);
};

module.exports = errorHandler;

