const { query } = require('../config/database');

const Department = {
  async findById(id) {
    const rows = await query('SELECT * FROM departments WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async findAll() {
    return query('SELECT * FROM departments WHERE is_active = TRUE ORDER BY performance_score DESC');
  },

  async getWithMetrics() {
    return query(`SELECT * FROM v_department_performance ORDER BY performance_score DESC`);
  },

  async update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    if (!fields.length) return null;
    values.push(id);
    await query(`UPDATE departments SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },
};

module.exports = Department;
