const { validationResult } = require('express-validator');
const { validationError } = require('../utils/response');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
    }));
    return validationError(res, formatted);
  }
  next();
}

module.exports = { validate };
