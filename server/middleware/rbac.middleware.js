const { forbidden } = require('../utils/response');

/**
 * Role-based access control middleware
 * @param  {...string} roles - Allowed roles
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return forbidden(res, 'Authentication required');
    }
    if (!roles.includes(req.user.role)) {
      return forbidden(res, `Access denied. Required role: ${roles.join(' or ')}`);
    }
    next();
  };
}

/**
 * Check if user has at least one of the specified roles
 */
function hasRole(...roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      return next();
    }
    return forbidden(res, 'Insufficient permissions');
  };
}

/**
 * Admin-level access (admin or super_admin)
 */
function adminOnly(req, res, next) {
  if (req.user && ['admin', 'super_admin'].includes(req.user.role)) {
    return next();
  }
  return forbidden(res, 'Admin access required');
}

/**
 * Super admin only
 */
function superAdminOnly(req, res, next) {
  if (req.user && req.user.role === 'super_admin') {
    return next();
  }
  return forbidden(res, 'Super admin access required');
}

module.exports = { authorize, hasRole, adminOnly, superAdminOnly };
