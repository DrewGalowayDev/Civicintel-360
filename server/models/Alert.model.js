const { query } = require('../config/database');

const Alert = {
  async findById(id) {
    const rows = await query(
      `SELECT sa.*, c.name AS county_name, u.full_name AS issued_by_name
       FROM security_alerts sa
       LEFT JOIN counties c ON sa.county_id = c.id
       LEFT JOIN users u ON sa.issued_by = u.id
       WHERE sa.id = ?`, [id]
    );
    return rows[0] || null;
  },

  async create(data) {
    const alertCode = `SEC-${new Date().getFullYear()}-${String(Date.now()).slice(-3).padStart(3, '0')}`;
    const result = await query(
      `INSERT INTO security_alerts (alert_code, title, description, alert_type, threat_level, county_id,
       subcounty, lat, lng, radius_km, affected_population, issued_by, issuing_agency, ai_confidence_score, public_advisory)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [alertCode, data.title, data.description, data.alert_type, data.threat_level,
       data.county_id || null, data.subcounty || null, data.lat || null, data.lng || null,
       data.radius_km || null, data.affected_population || null, data.issued_by,
       data.issuing_agency || null, data.ai_confidence_score || null, data.public_advisory || null]
    );
    return { id: result.insertId, alert_code: alertCode };
  },

  async update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(typeof value === 'object' ? JSON.stringify(value) : value);
      }
    }
    if (!fields.length) return null;
    values.push(id);
    await query(`UPDATE security_alerts SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async findAll({ page = 1, limit = 20, status, threat_level, alert_type, county_id }) {
    let sql = `SELECT sa.*, c.name AS county_name FROM security_alerts sa LEFT JOIN counties c ON sa.county_id = c.id WHERE 1=1`;
    const params = [];

    if (status) { sql += ' AND sa.status = ?'; params.push(status); }
    if (threat_level) { sql += ' AND sa.threat_level = ?'; params.push(threat_level); }
    if (alert_type) { sql += ' AND sa.alert_type = ?'; params.push(alert_type); }
    if (county_id) { sql += ' AND sa.county_id = ?'; params.push(county_id); }

    const countResult = await query(`SELECT COUNT(*) AS total FROM security_alerts sa WHERE 1=1${status ? ' AND sa.status = ?' : ''}${threat_level ? ' AND sa.threat_level = ?' : ''}${alert_type ? ' AND sa.alert_type = ?' : ''}${county_id ? ' AND sa.county_id = ?' : ''}`, params.slice(0));

    sql += ' ORDER BY FIELD(sa.threat_level, "red","orange","yellow","green"), sa.created_at DESC LIMIT ? OFFSET ?';
    params.push(String(limit), String((page - 1) * limit));

    const rows = await query(sql, params);
    return {
      data: rows,
      pagination: { page, limit, total: parseInt(countResult[0].total), totalPages: Math.ceil(countResult[0].total / limit) },
    };
  },

  async getActive() {
    return query(
      `SELECT sa.*, c.name AS county_name FROM security_alerts sa
       LEFT JOIN counties c ON sa.county_id = c.id
       WHERE sa.status IN ('active', 'monitoring')
       ORDER BY FIELD(sa.threat_level, 'red','orange','yellow','green'), sa.created_at DESC`
    );
  },

  async getPublicAlerts() {
    return query(
      `SELECT sa.id, sa.alert_code, sa.title, sa.alert_type, sa.threat_level, sa.status,
              sa.county_id, c.name AS county_name, sa.public_advisory, sa.created_at
       FROM security_alerts sa
       LEFT JOIN counties c ON sa.county_id = c.id
       WHERE sa.status IN ('active', 'monitoring') AND sa.public_advisory IS NOT NULL
       ORDER BY sa.created_at DESC`
    );
  },
};

module.exports = Alert;
