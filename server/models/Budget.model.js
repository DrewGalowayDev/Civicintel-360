const { query } = require('../config/database');

const Budget = {
  async findById(id) {
    const rows = await query(
      `SELECT bp.*, c.name AS county_name, d.name AS department_name
       FROM budget_projects bp
       LEFT JOIN counties c ON bp.county_id = c.id
       LEFT JOIN departments d ON bp.department_id = d.id
       WHERE bp.id = ?`, [id]
    );
    return rows[0] || null;
  },

  async findAll({ page = 1, limit = 20, county_id, department_id, status, category }) {
    let sql = `SELECT bp.*, c.name AS county_name, d.name AS department_name
               FROM budget_projects bp
               LEFT JOIN counties c ON bp.county_id = c.id
               LEFT JOIN departments d ON bp.department_id = d.id
               WHERE 1=1`;
    const params = [];

    if (county_id) { sql += ' AND bp.county_id = ?'; params.push(county_id); }
    if (department_id) { sql += ' AND bp.department_id = ?'; params.push(department_id); }
    if (status) { sql += ' AND bp.status = ?'; params.push(status); }
    if (category) { sql += ' AND bp.category = ?'; params.push(category); }

    const countQ = `SELECT COUNT(*) AS total FROM budget_projects bp WHERE 1=1${county_id ? ' AND bp.county_id = ?' : ''}${department_id ? ' AND bp.department_id = ?' : ''}${status ? ' AND bp.status = ?' : ''}${category ? ' AND bp.category = ?' : ''}`;
    const countResult = await query(countQ, params.slice(0));

    sql += ' ORDER BY bp.allocated_amount DESC LIMIT ? OFFSET ?';
    params.push(String(limit), String((page - 1) * limit));

    const rows = await query(sql, params);
    return {
      data: rows,
      pagination: { page, limit, total: parseInt(countResult[0].total), totalPages: Math.ceil(countResult[0].total / limit) },
    };
  },

  async getOverview() {
    const result = await query(
      `SELECT
        COUNT(*) AS total_projects,
        SUM(allocated_amount) AS total_allocated,
        SUM(disbursed_amount) AS total_disbursed,
        SUM(spent_amount) AS total_spent,
        ROUND(SUM(spent_amount) * 100.0 / GREATEST(SUM(allocated_amount), 1), 1) AS absorption_rate,
        ROUND(AVG(completion_percentage), 1) AS avg_completion,
        SUM(CASE WHEN status = 'stalled' THEN 1 ELSE 0 END) AS stalled_projects,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_projects,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_projects
       FROM budget_projects`
    );
    return result[0];
  },

  async create(data) {
    const code = `BP-${new Date().getFullYear()}-${String(Date.now()).slice(-3).padStart(3, '0')}`;
    const result = await query(
      `INSERT INTO budget_projects (project_code, name, description, department_id, county_id, category,
       allocated_amount, status, contractor_name, start_date, expected_end_date, vision2030_pillar, sdg_goal,
       gps_lat, gps_lng, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, data.name, data.description, data.department_id, data.county_id || null, data.category,
       data.allocated_amount, data.status || 'planned', data.contractor_name || null,
       data.start_date || null, data.expected_end_date || null, data.vision2030_pillar || null,
       data.sdg_goal || null, data.gps_lat || null, data.gps_lng || null, data.created_by || null]
    );
    return { id: result.insertId, project_code: code };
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
    await query(`UPDATE budget_projects SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async getCountyBudget(countyId) {
    return query(
      `SELECT * FROM v_budget_county_overview WHERE county_id = ?`, [countyId]
    );
  },
};

module.exports = Budget;
