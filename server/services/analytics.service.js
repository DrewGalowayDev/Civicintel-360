/**
 * Analytics Service — dashboard statistics, trends, breakdowns
 */

const { query } = require('../config/database');

const AnalyticsService = {
  async getDashboardSummary() {
    const [result] = await query('CALL sp_dashboard_summary()');
    return result[0] || {};
  },

  async getCountyAnalytics(countyId) {
    const [result] = await query('CALL sp_county_analytics(?)', [countyId]);
    return result[0] || {};
  },

  async getReportCategoryBreakdown(countyId = null) {
    const [result] = await query('CALL sp_report_category_breakdown(?)', [countyId]);
    return result;
  },

  async getDepartmentRanking() {
    const [result] = await query('CALL sp_department_ranking()');
    return result;
  },

  async getMonthlyTrends(months = 12) {
    return query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
        COUNT(*) AS total_reports,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN category = 'corruption' THEN 1 ELSE 0 END) AS corruption,
        SUM(CASE WHEN priority IN ('critical','high') THEN 1 ELSE 0 END) AS high_priority
      FROM reports
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? MONTH)
      GROUP BY month ORDER BY month`,
      [months]
    );
  },

  async getCountyComparison() {
    return query('SELECT * FROM v_county_report_summary ORDER BY total_reports DESC');
  },

  async getDepartmentPerformance() {
    return query('SELECT * FROM v_department_performance ORDER BY avg_resolution_hours ASC');
  },

  async getUserActivity(days = 30) {
    return query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS actions
       FROM audit_logs
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY date ORDER BY date`, [days]
    );
  },

  async getReportHeatmapData(countyId = null) {
    let sql = `SELECT gps_lat AS lat, gps_lng AS lng, category, priority, status
               FROM reports WHERE gps_lat IS NOT NULL AND gps_lng IS NOT NULL`;
    const params = [];
    if (countyId) { sql += ' AND county_id = ?'; params.push(countyId); }
    sql += ' ORDER BY created_at DESC LIMIT 1000';
    return query(sql, params);
  },

  async getResolutionTimeline(countyId = null) {
    let sql = `SELECT DATE_FORMAT(updated_at, '%Y-%m') AS month,
        AVG(TIMESTAMPDIFF(HOUR, created_at, updated_at)) AS avg_hours,
        MIN(TIMESTAMPDIFF(HOUR, created_at, updated_at)) AS min_hours,
        MAX(TIMESTAMPDIFF(HOUR, created_at, updated_at)) AS max_hours,
        COUNT(*) AS resolved_count
      FROM reports WHERE status = 'resolved'`;
    const params = [];
    if (countyId) { sql += ' AND county_id = ?'; params.push(countyId); }
    sql += ' GROUP BY month ORDER BY month LIMIT 12';
    return query(sql, params);
  },

  async getBudgetOverview(countyId = null) {
    let sql = `SELECT
        COUNT(*) AS total_projects,
        SUM(allocated_amount) AS total_allocated,
        SUM(disbursed_amount) AS total_disbursed,
        SUM(spent_amount) AS total_spent,
        ROUND(AVG(completion_percentage), 1) AS avg_completion,
        SUM(CASE WHEN status = 'stalled' THEN 1 ELSE 0 END) AS stalled,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
      FROM budget_projects`;
    const params = [];
    if (countyId) { sql += ' WHERE county_id = ?'; params.push(countyId); }
    const [result] = await query(sql, params);
    return result;
  },

  async getGovernanceRiskHistory(countyId, limit = 12) {
    return query(
      `SELECT * FROM governance_risk_history
       WHERE county_id = ? ORDER BY snapshot_date DESC LIMIT ?`,
      [countyId, limit]
    );
  },

  async getTopReporters(limit = 10) {
    return query(
      `SELECT u.id, u.full_name, u.avatar_url, u.county_id, c.name AS county_name,
        COUNT(r.id) AS report_count,
        SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count
      FROM users u
      JOIN reports r ON r.user_id = u.id
      LEFT JOIN counties c ON u.county_id = c.id
      WHERE u.is_active = TRUE
      GROUP BY u.id
      ORDER BY report_count DESC LIMIT ?`,
      [limit]
    );
  },

  async getAlertTrends(months = 6) {
    return query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
        threat_level,
        COUNT(*) AS count
      FROM security_alerts
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? MONTH)
      GROUP BY month, threat_level
      ORDER BY month`,
      [months]
    );
  },
};

module.exports = AnalyticsService;
