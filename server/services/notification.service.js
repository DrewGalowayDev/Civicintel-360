/**
 * Notification Service — in-app + email notifications
 */

const { query } = require('../config/database');
const { sendMail } = require('../config/mailer');
const { getIO } = require('../config/socket');
const logger = require('../utils/logger');

const NotificationService = {
  async create({ user_id, title, message, type = 'info', link, entity_type, entity_id }) {
    const result = await query(
      `INSERT INTO notifications (user_id, title, message, type, link, entity_type, entity_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user_id, title, message, type, link || null, entity_type || null, entity_id || null]
    );

    // Push real-time via Socket.io
    try {
      const io = getIO();
      io.to(`user_${user_id}`).emit('notification', {
        id: result.insertId,
        title, message, type, link, created_at: new Date(),
      });
    } catch (e) { /* socket may not be initialized */ }

    return { id: result.insertId };
  },

  async getForUser(userId, { page = 1, limit = 20, unread_only = false } = {}) {
    let sql = 'SELECT * FROM notifications WHERE user_id = ?';
    const params = [userId];
    if (unread_only) { sql += ' AND is_read = FALSE'; }
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) AS total');
    const [countRes] = await query(countSql, params);

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(String(limit), String((page - 1) * limit));
    const rows = await query(sql, params);

    return {
      data: rows,
      pagination: { page, limit, total: countRes.total, totalPages: Math.ceil(countRes.total / limit) },
    };
  },

  async markRead(notificationId, userId) {
    await query('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [notificationId, userId]);
  },

  async markAllRead(userId) {
    await query('UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE', [userId]);
  },

  async getUnreadCount(userId) {
    const [result] = await query('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = FALSE', [userId]);
    return parseInt(result.count);
  },

  async delete(notificationId, userId) {
    await query('DELETE FROM notifications WHERE id = ? AND user_id = ?', [notificationId, userId]);
  },

  // Broadcast to all users with a specific role
  async broadcastToRole(role, { title, message, type = 'info', link }) {
    const users = await query('SELECT id FROM users WHERE role = ? AND is_active = TRUE', [role]);
    const promises = users.map(u => this.create({ user_id: u.id, title, message, type, link }));
    await Promise.allSettled(promises);
    return { sent: users.length };
  },

  // Broadcast to county officers
  async notifyCountyOfficers(countyId, { title, message, type = 'info', link }) {
    const users = await query(
      `SELECT id FROM users WHERE county_id = ? AND role IN ('officer','analyst','admin') AND is_active = TRUE`,
      [countyId]
    );
    const promises = users.map(u => this.create({ user_id: u.id, title, message, type, link }));
    await Promise.allSettled(promises);
    return { sent: users.length };
  },

  // Send email notification
  async sendEmail(to, subject, htmlBody) {
    try {
      await sendMail({ to, subject, html: htmlBody });
      logger.info('Email notification sent', { to, subject });
    } catch (err) {
      logger.error('Failed to send email notification', { to, error: err.message });
    }
  },

  // Report status change notification
  async notifyReportStatusChange(report, newStatus, userId) {
    if (report.user_id) {
      await this.create({
        user_id: report.user_id,
        title: 'Report Status Updated',
        message: `Your report "${report.title}" status changed to ${newStatus}`,
        type: newStatus === 'resolved' ? 'success' : 'info',
        link: `/reports/${report.id}`,
        entity_type: 'report',
        entity_id: report.id,
      });
    }
  },

  // New alert notification
  async notifyNewAlert(alert) {
    const type = alert.threat_level === 'critical' ? 'danger' : alert.threat_level === 'high' ? 'warning' : 'info';
    await this.broadcastToRole('security', {
      title: `New ${alert.threat_level} Security Alert`,
      message: alert.title,
      type,
      link: `/security/alerts/${alert.id}`,
    });
    if (alert.county_id) {
      await this.notifyCountyOfficers(alert.county_id, {
        title: 'Security Alert in Your County',
        message: alert.title,
        type,
        link: `/security/alerts/${alert.id}`,
      });
    }
  },
};

module.exports = NotificationService;
