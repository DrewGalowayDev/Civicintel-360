const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'civicintel_kenya',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  waitForConnections: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  supportBigNumbers: true,
  bigNumberStrings: true,
  dateStrings: true,
  typeCast: true,
});

async function testConnection() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
}

async function query(sql, params) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function queryWithPagination(sql, params, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const countSql = `SELECT COUNT(*) AS total FROM (${sql}) AS countTable`;
  const [countResult] = await pool.execute(countSql, params);
  const total = countResult[0].total;

  const pagedSql = `${sql} LIMIT ? OFFSET ?`;
  const [rows] = await pool.execute(pagedSql, [...params, String(limit), String(offset)]);

  return {
    data: rows,
    pagination: {
      page,
      limit,
      total: parseInt(total),
      totalPages: Math.ceil(total / limit),
    },
  };
}

module.exports = { pool, query, queryWithPagination, testConnection };
