const { query } = require('../config/database');

/**
 * Log action to audit trail
 */
async function auditLog(req, res, next) {
  // Store original json
  const originalJson = res.json.bind(res);
  res.json = function (body) {
    if (body && body.success && req.method !== 'GET') {
      const logEntry = {
        user_id: req.user ? req.user.id : null,
        action: `${req.method} ${req.originalUrl}`,
        entity_type: req.originalUrl.split('/')[2] || 'unknown',
        entity_id: req.params.id || null,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.headers['user-agent'],
      };

      query(
        'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
        [logEntry.user_id, logEntry.action, logEntry.entity_type, logEntry.entity_id, logEntry.ip_address, logEntry.user_agent]
      ).catch(() => {}); // Fire and forget
    }
    return originalJson(body);
  };
  next();
}

module.exports = { auditLog };
