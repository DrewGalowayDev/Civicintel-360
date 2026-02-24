/**
 * Standardized API response helpers
 */

function success(res, data = null, message = 'Success', statusCode = 200, pagination = null) {
  const response = { success: true, message, data };
  if (pagination) response.pagination = pagination;
  return res.status(statusCode).json(response);
}

function created(res, data = null, message = 'Created successfully') {
  return success(res, data, message, 201);
}

function error(res, message = 'Internal server error', statusCode = 500, errors = null) {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
}

function notFound(res, message = 'Resource not found') {
  return error(res, message, 404);
}

function unauthorized(res, message = 'Unauthorized') {
  return error(res, message, 401);
}

function forbidden(res, message = 'Forbidden') {
  return error(res, message, 403);
}

function validationError(res, errors) {
  return error(res, 'Validation failed', 422, errors);
}

module.exports = { success, created, error, notFound, unauthorized, forbidden, validationError };
