const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { unauthorized } = require('../utils/response');

/**
 * Verify JWT access token
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return unauthorized(res, 'Access token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const users = await query('SELECT id, uuid, full_name, email, role, county_id, department_id, is_active FROM users WHERE id = ?', [decoded.id]);

    if (!users.length || !users[0].is_active) {
      return unauthorized(res, 'User not found or deactivated');
    }

    req.user = users[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Token expired');
    }
    return unauthorized(res, 'Invalid token');
  }
}

/**
 * Optional auth — sets req.user if token present but doesn't block
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const users = await query('SELECT id, uuid, full_name, email, role, county_id, department_id FROM users WHERE id = ? AND is_active = TRUE', [decoded.id]);
      if (users.length) req.user = users[0];
    }
  } catch {
    // Silently ignore
  }
  next();
}

module.exports = { authenticate, optionalAuth };
