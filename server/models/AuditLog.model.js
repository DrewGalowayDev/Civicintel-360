const { query } = require('../config/database');

const AuditLog = {
  async findAll({ page = 1, limit = 50, user_id, action, entity_type, start_date, end_date }) {
    let sql = `SELECT al.*, u.full_name AS user_name, u.email AS user_email
               FROM audit_logs al
               LEFT JOIN users u ON al.user_id = u.id
               WHERE 1=1`;
    const params = [];

    if (user_id) { sql += ' AND al.user_id = ?'; params.push(user_id); }
    if (action) { sql += ' AND al.action = ?'; params.push(action); }
    if (entity_type) { sql += ' AND al.entity_type = ?'; params.push(entity_type); }
    if (start_date) { sql += ' AND al.created_at >= ?'; params.push(start_date); }
    if (end_date) { sql += ' AND al.created_at <= ?'; params.push(end_date); }

    const countSql = sql.replace(/SELECT .* FROM/, 'SELECT COUNT(*) AS total FROM');
    const countResult = await query(countSql, params.slice(0));

    sql += ' ORDER BY al.created_at DESC LIMIT ? OFFSET ?';
    params.push(String(limit), String((page - 1) * limit));

    const rows = await query(sql, params);
    return {
      data: rows,
      pagination: { page, limit, total: parseInt(countResult[0].total), totalPages: Math.ceil(countResult[0].total / limit) },
    };
  },

  async findById(id) {
    const rows = await query(
      `SELECT al.*, u.full_name AS user_name FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id WHERE al.id = ?`, [id]
    );
    return rows[0] || null;
  },

  async create({ user_id, action, entity_type, entity_id, details, ip_address }) {
    const result = await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id || null, action, entity_type, entity_id || null,
       typeof details === 'object' ? JSON.stringify(details) : details || null,
       ip_address || null]
    );
    return { id: result.insertId };
  },

  async getUserActivity(userId, limit = 20) {
    return query(
      `SELECT * FROM audit_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`,
      [userId, String(limit)]
    );
  },

  async getRecentActions(limit = 100) {
    return query(
      `SELECT al.*, u.full_name AS user_name FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC LIMIT ?`, [String(limit)]
    );
  },

  async getActionSummary(days = 30) {
    return query(
      `SELECT action, entity_type, COUNT(*) AS count
       FROM audit_logs
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY action, entity_type
       ORDER BY count DESC`, [days]
    );
  },
};

module.exports = AuditLog;
