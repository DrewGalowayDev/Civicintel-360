const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = {
  async findById(id) {
    const rows = await query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async findByEmail(email) {
    const rows = await query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findByUuid(uuid) {
    const rows = await query('SELECT * FROM users WHERE uuid = ?', [uuid]);
    return rows[0] || null;
  },

  async create(userData) {
    const { v4: uuidv4 } = require('uuid');
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const uuid = uuidv4();

    const result = await query(
      `INSERT INTO users (uuid, full_name, email, phone, national_id, password_hash, role, county_id, subcounty, ward)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuid, userData.full_name, userData.email, userData.phone || null, userData.national_id || null,
       hashedPassword, userData.role || 'citizen', userData.county_id || null, userData.subcounty || null, userData.ward || null]
    );

    return { id: result.insertId, uuid, email: userData.email, role: userData.role || 'citizen' };
  },

  async update(id, data) {
    const fields = [];
    const values = [];
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && !['id', 'uuid', 'created_at'].includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    if (!fields.length) return null;
    values.push(id);
    await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async updateLoginInfo(id) {
    await query('UPDATE users SET last_login = NOW(), login_count = login_count + 1 WHERE id = ?', [id]);
  },

  async setRefreshToken(id, token) {
    await query('UPDATE users SET refresh_token = ? WHERE id = ?', [token, id]);
  },

  async findAll({ page = 1, limit = 20, role, county_id, search }) {
    let sql = 'SELECT id, uuid, full_name, email, phone, role, county_id, is_verified, is_active, last_login, login_count, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) { sql += ' AND role = ?'; params.push(role); }
    if (county_id) { sql += ' AND county_id = ?'; params.push(county_id); }
    if (search) { sql += ' AND (full_name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    sql += ' ORDER BY created_at DESC';

    const countResult = await query(`SELECT COUNT(*) AS total FROM users WHERE 1=1${role ? ' AND role = ?' : ''}${county_id ? ' AND county_id = ?' : ''}${search ? ' AND (full_name LIKE ? OR email LIKE ?)' : ''}`, params);

    const offset = (page - 1) * limit;
    sql += ' LIMIT ? OFFSET ?';
    params.push(String(limit), String(offset));

    const rows = await query(sql, params);
    return {
      data: rows,
      pagination: { page, limit, total: parseInt(countResult[0].total), totalPages: Math.ceil(countResult[0].total / limit) },
    };
  },

  async verifyPassword(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  },
};

module.exports = User;
