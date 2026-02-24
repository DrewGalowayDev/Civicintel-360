/**
 * Security Controller — alerts, conflict tracking, rapid response
 */

const Alert = require('../models/Alert.model');
const NotificationService = require('../services/notification.service');
const GeospatialService = require('../services/geospatial.service');
const { query } = require('../config/database');
const { success, created, notFound, error } = require('../utils/response');

exports.getAlerts = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      county_id: req.query.county_id,
      threat_level: req.query.threat_level,
      alert_type: req.query.alert_type,
      status: req.query.status,
    };
    const result = await Alert.findAll(filters);
    success(res, result.data, 'Alerts retrieved', result.pagination);
  } catch (err) { next(err); }
};

exports.getAlertById = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return notFound(res, 'Alert not found');
    success(res, alert);
  } catch (err) { next(err); }
};

exports.createAlert = async (req, res, next) => {
  try {
    const data = { ...req.body, reported_by: req.user.id };
    const alert = await Alert.create(data);

    // Notify security team
    NotificationService.notifyNewAlert({ ...data, id: alert.id }).catch(() => {});

    created(res, alert, 'Security alert created');
  } catch (err) { next(err); }
};

exports.updateAlert = async (req, res, next) => {
  try {
    const alert = await Alert.update(req.params.id, req.body);
    if (!alert) return notFound(res, 'Alert not found');
    success(res, alert, 'Alert updated');
  } catch (err) { next(err); }
};

exports.getPublicAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.getPublicAlerts();
    success(res, alerts);
  } catch (err) { next(err); }
};

exports.getConflictMap = async (req, res, next) => {
  try {
    const zones = await GeospatialService.getConflictZones();
    success(res, zones);
  } catch (err) { next(err); }
};

exports.getNearbyAlerts = async (req, res, next) => {
  try {
    const { lat, lng, radius = 25 } = req.query;
    if (!lat || !lng) return error(res, 'Coordinates required', 400);
    const alerts = await GeospatialService.getNearbyAlerts(parseFloat(lat), parseFloat(lng), parseFloat(radius));
    success(res, alerts);
  } catch (err) { next(err); }
};

// Rapid Response
exports.createRapidResponse = async (req, res, next) => {
  try {
    const { alert_id, response_type, description, responding_agency, priority } = req.body;
    const result = await query(
      `INSERT INTO rapid_responses (alert_id, response_type, description, responding_agency, priority, initiated_by, status)
       VALUES (?, ?, ?, ?, ?, ?, 'initiated')`,
      [alert_id, response_type, description, responding_agency || null, priority || 'medium', req.user.id]
    );
    created(res, { id: result.insertId }, 'Rapid response initiated');
  } catch (err) { next(err); }
};

exports.getRapidResponses = async (req, res, next) => {
  try {
    const alertId = req.query.alert_id;
    let sql = `SELECT rr.*, u.full_name AS initiated_by_name, sa.title AS alert_title
               FROM rapid_responses rr
               LEFT JOIN users u ON rr.initiated_by = u.id
               LEFT JOIN security_alerts sa ON rr.alert_id = sa.id`;
    const params = [];
    if (alertId) { sql += ' WHERE rr.alert_id = ?'; params.push(alertId); }
    sql += ' ORDER BY rr.created_at DESC LIMIT 50';
    const responses = await query(sql, params);
    success(res, responses);
  } catch (err) { next(err); }
};

exports.updateRapidResponse = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    await query(
      'UPDATE rapid_responses SET status = ?, notes = CONCAT(IFNULL(notes,""), ?) WHERE id = ?',
      [status, `\n[${new Date().toISOString()}] ${notes || ''}`, req.params.id]
    );
    success(res, null, 'Response updated');
  } catch (err) { next(err); }
};
