const logger = require('../utils/logger');
const { error } = require('../utils/response');

function errorHandler(err, req, res, _next) {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return error(res, 'File too large. Maximum size is 10MB.', 413);
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return error(res, 'Too many files. Maximum is 5.', 413);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return error(res, 'Invalid token', 401);
  }
  if (err.name === 'TokenExpiredError') {
    return error(res, 'Token expired', 401);
  }

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    return error(res, 'Duplicate entry', 409);
  }

  // Default
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return error(res, message, statusCode);
}

module.exports = { errorHandler };
