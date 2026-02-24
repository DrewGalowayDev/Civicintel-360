/**
 * Reports Controller
 */

const Report = require('../models/Report.model');
const ReportService = require('../services/report.service');
const AIService = require('../services/ai.service');
const { success, created, error, notFound } = require('../utils/response');
const { generateTrackingToken } = require('../utils/encryption');

exports.getAll = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      county_id: req.query.county_id,
      category: req.query.category,
      status: req.query.status,
      priority: req.query.priority,
      department_id: req.query.department_id,
      search: req.query.search,
      sort: req.query.sort || 'created_at',
      order: req.query.order || 'DESC',
    };
    const result = await Report.findAll(filters);
    success(res, result.data, 'Reports retrieved', result.pagination);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const report = await ReportService.getReportWithContext(req.params.id);
    if (!report) return notFound(res, 'Report not found');
    await Report.incrementView(req.params.id);
    success(res, report);
  } catch (err) { next(err); }
};

exports.getByReference = async (req, res, next) => {
  try {
    const report = await Report.findByReferenceCode(req.params.code);
    if (!report) return notFound(res, 'Report not found');
    success(res, report);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, user_id: req.user?.id || null };

    // Handle file uploads
    if (req.files && req.files.length) {
      data.evidence_urls = JSON.stringify(req.files.map(f => `/uploads/${f.filename}`));
    }

    // Anonymous tracking
    if (!req.user) {
      data.is_anonymous = true;
      data.anonymous_token = generateTrackingToken();
    }

    const report = await ReportService.createReport(data, req.user?.id);
    created(res, report, 'Report submitted successfully');
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return notFound(res, 'Report not found');

    // Citizens can only edit their own pending reports
    if (req.user.role === 'citizen' && (report.user_id !== req.user.id || report.status !== 'pending')) {
      return error(res, 'You can only edit your own pending reports', 403);
    }

    const updated = await Report.update(req.params.id, req.body);
    success(res, updated, 'Report updated');
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const report = await ReportService.updateStatus(req.params.id, status, req.user.id, notes);
    if (!report) return notFound(res, 'Report not found');
    success(res, report, 'Report status updated');
  } catch (err) { next(err); }
};

exports.assignOfficer = async (req, res, next) => {
  try {
    const { officer_id } = req.body;
    const report = await ReportService.assignOfficer(req.params.id, officer_id);
    if (!report) return notFound(res, 'Report not found');
    success(res, report, 'Officer assigned');
  } catch (err) { next(err); }
};

exports.escalate = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const report = await ReportService.escalateReport(req.params.id, req.user.id, reason);
    if (!report) return notFound(res, 'Report not found');
    success(res, report, 'Report escalated');
  } catch (err) { next(err); }
};

exports.upvote = async (req, res, next) => {
  try {
    const result = await Report.upvote(req.params.id, req.user.id);
    success(res, result);
  } catch (err) { next(err); }
};

exports.getTimeline = async (req, res, next) => {
  try {
    const timeline = await Report.getTimeline(req.params.id);
    success(res, timeline);
  } catch (err) { next(err); }
};

exports.getNearby = async (req, res, next) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    if (!lat || !lng) return error(res, 'Latitude and longitude required', 400);
    const reports = await Report.getNearby(parseFloat(lat), parseFloat(lng), parseFloat(radius));
    success(res, reports);
  } catch (err) { next(err); }
};

exports.getMyReports = async (req, res, next) => {
  try {
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      user_id: req.user.id,
      status: req.query.status,
    };
    // Use a user-specific query
    const { query: dbQuery } = require('../config/database');
    let sql = `SELECT r.*, c.name AS county_name FROM reports r
               LEFT JOIN counties c ON r.county_id = c.id
               WHERE r.user_id = ?`;
    const params = [req.user.id];
    if (filters.status) { sql += ' AND r.status = ?'; params.push(filters.status); }
    sql += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    params.push(String(filters.limit), String((filters.page - 1) * filters.limit));

    const reports = await dbQuery(sql, params);
    const [countRes] = await dbQuery(
      `SELECT COUNT(*) AS total FROM reports WHERE user_id = ?${filters.status ? ' AND status = ?' : ''}`,
      filters.status ? [req.user.id, filters.status] : [req.user.id]
    );
    success(res, reports, 'My reports', {
      page: filters.page, limit: filters.limit,
      total: countRes.total, totalPages: Math.ceil(countRes.total / filters.limit),
    });
  } catch (err) { next(err); }
};

exports.trackAnonymous = async (req, res, next) => {
  try {
    const { token } = req.params;
    const report = await Report.findByAnonymousToken(token);
    if (!report) return notFound(res, 'Report not found');
    success(res, report);
  } catch (err) { next(err); }
};
