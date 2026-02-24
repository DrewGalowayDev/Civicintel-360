/**
 * Admin Controller — system settings, audit logs, stats
 */

const AuditLog = require('../models/AuditLog.model');
const { query } = require('../config/database');
const { success, notFound } = require('../utils/response');

exports.getSystemSettings = async (req, res, next) => {
  try {
    const settings = await query('SELECT * FROM system_settings');
    const formatted = {};
    for (const s of settings) {
      formatted[s.setting_key] = { value: s.setting_value, type: s.setting_type, description: s.description };
    }
    success(res, formatted);
  } catch (err) { next(err); }
};

exports.updateSetting = async (req, res, next) => {
  try {
    const { key, value } = req.body;
    await query(
      `UPDATE system_settings SET setting_value = ?, updated_by = ? WHERE setting_key = ?`,
      [value, req.user.id, key]
    );
    success(res, null, 'Setting updated');
  } catch (err) { next(err); }
};

exports.getAuditLogs = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 50,
      user_id: req.query.user_id,
      action: req.query.action,
      entity_type: req.query.entity_type,
      start_date: req.query.start_date,
      end_date: req.query.end_date,
    };
    const result = await AuditLog.findAll(filters);
    success(res, result.data, 'Audit logs retrieved', result.pagination);
  } catch (err) { next(err); }
};

exports.getAuditSummary = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const summary = await AuditLog.getActionSummary(days);
    success(res, summary);
  } catch (err) { next(err); }
};

exports.getSystemStats = async (req, res, next) => {
  try {
    const [userStats] = await query(
      `SELECT COUNT(*) AS total_users,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) AS active_users,
        SUM(CASE WHEN last_login >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS weekly_active,
        SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS new_users_30d
      FROM users`
    );
    const [reportStats] = await query(
      `SELECT COUNT(*) AS total_reports,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS new_reports_7d
      FROM reports`
    );
    const [alertStats] = await query(
      `SELECT COUNT(*) AS total_alerts,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active
      FROM security_alerts`
    );

    success(res, { users: userStats, reports: reportStats, alerts: alertStats });
  } catch (err) { next(err); }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const NotificationService = require('../services/notification.service');
    const result = await NotificationService.getForUser(req.user.id, {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      unread_only: req.query.unread === 'true',
    });
    success(res, result.data, 'Notifications', result.pagination);
  } catch (err) { next(err); }
};

exports.markNotificationRead = async (req, res, next) => {
  try {
    const NotificationService = require('../services/notification.service');
    await NotificationService.markRead(req.params.id, req.user.id);
    success(res, null, 'Notification marked as read');
  } catch (err) { next(err); }
};

exports.markAllNotificationsRead = async (req, res, next) => {
  try {
    const NotificationService = require('../services/notification.service');
    await NotificationService.markAllRead(req.user.id);
    success(res, null, 'All notifications marked as read');
  } catch (err) { next(err); }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const NotificationService = require('../services/notification.service');
    const count = await NotificationService.getUnreadCount(req.user.id);
    success(res, { count });
  } catch (err) { next(err); }
};
