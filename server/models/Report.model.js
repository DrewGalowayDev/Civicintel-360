const { query, pool } = require('../config/database');

const Report = {
  async findById(id) {
    const rows = await query(
      `SELECT r.*, c.name AS county_name, u.full_name AS reporter_name,
              d.name AS department_name, o.full_name AS officer_name
       FROM reports r
       JOIN counties c ON r.county_id = c.id
       LEFT JOIN users u ON r.reporter_id = u.id
       LEFT JOIN departments d ON r.assigned_department_id = d.id
       LEFT JOIN users o ON r.assigned_officer_id = o.id
       WHERE r.id = ?`, [id]
    );
    return rows[0] || null;
  },

  async findByReferenceCode(code) {
    const rows = await query('SELECT * FROM reports WHERE reference_code = ?', [code]);
    return rows[0] || null;
  },

  async findByAnonymousToken(token) {
    const rows = await query(
      `SELECT r.*, c.name AS county_name FROM reports r
       JOIN counties c ON r.county_id = c.id
       WHERE r.anonymous_token = ?`, [token]
    );
    return rows[0] || null;
  },

  async create(data) {
    const refCode = `CIV-${new Date().getFullYear()}-${String(Date.now()).slice(-5).padStart(5, '0')}`;

    const result = await query(
      `INSERT INTO reports (reference_code, title, description, category, subcategory, severity, 
       is_anonymous, reporter_id, anonymous_token, county_id, subcounty, ward, location_description,
       lat, lng, ai_risk_score, ai_sentiment, ai_tags, source, sla_deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [refCode, data.title, data.description, data.category, data.subcategory || null,
       data.severity, data.is_anonymous || false, data.reporter_id || null,
       data.anonymous_token || null, data.county_id, data.subcounty || null,
       data.ward || null, data.location_description || null, data.lat || null,
       data.lng || null, data.ai_risk_score || 0, data.ai_sentiment || 'neutral',
       data.ai_tags ? JSON.stringify(data.ai_tags) : null, data.source || 'web',
       data.sla_deadline || null]
    );

    return { id: result.insertId, reference_code: refCode };
  },

  async update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && !['id', 'reference_code', 'created_at'].includes(key)) {
        fields.push(`${key} = ?`);
        values.push(typeof value === 'object' ? JSON.stringify(value) : value);
      }
    }
    if (!fields.length) return null;
    values.push(id);
    await query(`UPDATE reports SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async findAll({ page = 1, limit = 20, county_id, category, severity, status, reporter_id, search, sort = 'created_at', order = 'DESC' }) {
    let sql = `SELECT r.*, c.name AS county_name, u.full_name AS reporter_name, d.name AS department_name
               FROM reports r
               JOIN counties c ON r.county_id = c.id
               LEFT JOIN users u ON r.reporter_id = u.id
               LEFT JOIN departments d ON r.assigned_department_id = d.id
               WHERE 1=1`;
    const params = [];

    if (county_id) { sql += ' AND r.county_id = ?'; params.push(county_id); }
    if (category) { sql += ' AND r.category = ?'; params.push(category); }
    if (severity) { sql += ' AND r.severity = ?'; params.push(severity); }
    if (status) { sql += ' AND r.status = ?'; params.push(status); }
    if (reporter_id) { sql += ' AND r.reporter_id = ?'; params.push(reporter_id); }
    if (search) { sql += ' AND (r.title LIKE ? OR r.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const allowedSorts = ['created_at', 'ai_risk_score', 'severity', 'upvote_count'];
    const sortCol = allowedSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const countParams = [...params];
    const countSql = `SELECT COUNT(*) AS total FROM reports r WHERE 1=1${county_id ? ' AND r.county_id = ?' : ''}${category ? ' AND r.category = ?' : ''}${severity ? ' AND r.severity = ?' : ''}${status ? ' AND r.status = ?' : ''}${reporter_id ? ' AND r.reporter_id = ?' : ''}${search ? ' AND (r.title LIKE ? OR r.description LIKE ?)' : ''}`;
    const countResult = await query(countSql, countParams);
    const total = parseInt(countResult[0].total);

    sql += ` ORDER BY r.${sortCol} ${sortOrder} LIMIT ? OFFSET ?`;
    params.push(String(limit), String((page - 1) * limit));

    const rows = await query(sql, params);
    return {
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  async getTimeline(reportId) {
    return query(
      `SELECT ru.*, u.full_name AS author_name, u.role AS author_role
       FROM report_updates ru
       LEFT JOIN users u ON ru.author_id = u.id
       WHERE ru.report_id = ?
       ORDER BY ru.created_at ASC`, [reportId]
    );
  },

  async addUpdate(data) {
    const result = await query(
      `INSERT INTO report_updates (report_id, author_id, update_type, old_status, new_status, content, is_public, is_official)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.report_id, data.author_id || null, data.update_type, data.old_status || null,
       data.new_status || null, data.content || null, data.is_public !== false, data.is_official || false]
    );
    return result;
  },

  async getNearby(lat, lng, radiusKm = 2, limit = 20) {
    const sql = `
      SELECT r.*, c.name AS county_name,
        (6371 * acos(cos(radians(?)) * cos(radians(lat)) * cos(radians(lng) - radians(?)) + sin(radians(?)) * sin(radians(lat)))) AS distance
      FROM reports r
      JOIN counties c ON r.county_id = c.id
      WHERE r.lat IS NOT NULL AND r.lng IS NOT NULL
      HAVING distance < ?
      ORDER BY distance
      LIMIT ?`;
    return query(sql, [lat, lng, lat, radiusKm, String(limit)]);
  },

  async incrementView(id) {
    await query('UPDATE reports SET view_count = view_count + 1 WHERE id = ?', [id]);
  },

  async upvote(reportId, userId) {
    try {
      await query('INSERT INTO report_upvotes (report_id, user_id) VALUES (?, ?)', [reportId, userId]);
      await query('UPDATE reports SET upvote_count = upvote_count + 1 WHERE id = ?', [reportId]);
      return true;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return false;
      throw err;
    }
  },
};

module.exports = Report;
