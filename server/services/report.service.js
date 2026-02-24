/**
 * Report Service — orchestrates report lifecycle with notifications, AI scoring, geospatial
 */

const Report = require('../models/Report.model');
const AIService = require('./ai.service');
const NotificationService = require('./notification.service');
const GeospatialService = require('./geospatial.service');
const { getIO } = require('../config/socket');
const logger = require('../utils/logger');

const ReportService = {
  async createReport(data, userId = null) {
    // Auto-detect county from GPS if not provided
    if (!data.county_id && data.gps_lat && data.gps_lng) {
      const nearest = await GeospatialService.findNearestCounty(data.gps_lat, data.gps_lng);
      if (nearest) data.county_id = nearest.id;
    }

    // Validate Kenya bounds
    if (data.gps_lat && data.gps_lng && !GeospatialService.isInKenya(data.gps_lat, data.gps_lng)) {
      logger.warn('Report coordinates outside Kenya', { lat: data.gps_lat, lng: data.gps_lng });
    }

    const report = await Report.create(data);

    // Calculate AI risk score
    try {
      const fullReport = await Report.findById(report.id);
      const riskScore = AIService.calculateReportRiskScore(fullReport);
      const sentiment = AIService.analyzeSentiment(fullReport.description);
      await Report.update(report.id, {
        ai_risk_score: riskScore,
        ai_sentiment: sentiment.label,
      });
    } catch (err) {
      logger.error('AI scoring failed for report', { reportId: report.id, error: err.message });
    }

    // Real-time broadcast
    try {
      const io = getIO();
      io.emit('new_report', { id: report.id, reference_code: report.reference_code, county_id: data.county_id });
      if (data.county_id) {
        io.to(`county_${data.county_id}`).emit('county_report', { id: report.id });
      }
    } catch (e) { /* socket not ready */ }

    // Notify county officers
    if (data.county_id) {
      NotificationService.notifyCountyOfficers(data.county_id, {
        title: 'New Report Submitted',
        message: `New ${data.category} report: "${data.title}"`,
        type: data.severity === 'critical' ? 'danger' : 'info',
        link: `/reports/${report.id}`,
      }).catch(err => logger.error('Notification failed', { error: err.message }));
    }

    return report;
  },

  async updateStatus(reportId, newStatus, userId, notes = null) {
    const report = await Report.findById(reportId);
    if (!report) return null;

    await Report.update(reportId, { status: newStatus, assigned_officer_id: userId });

    // Add timeline entry
    await Report.addUpdate(reportId, {
      status: newStatus,
      notes: notes || `Status changed to ${newStatus}`,
      updated_by: userId,
    });

    // Notify report owner
    await NotificationService.notifyReportStatusChange(report, newStatus, userId);

    // Real-time
    try {
      const io = getIO();
      io.emit('report_updated', { id: reportId, status: newStatus });
    } catch (e) { /* */ }

    return Report.findById(reportId);
  },

  async assignOfficer(reportId, officerId) {
    const report = await Report.findById(reportId);
    if (!report) return null;

    await Report.update(reportId, { assigned_officer_id: officerId, status: 'investigating' });

    await Report.addUpdate(reportId, {
      status: 'investigating',
      notes: 'Report assigned to officer',
      updated_by: officerId,
    });

    await NotificationService.create({
      user_id: officerId,
      title: 'Report Assigned to You',
      message: `You have been assigned report: "${report.title}"`,
      type: 'info',
      link: `/reports/${reportId}`,
      entity_type: 'report',
      entity_id: reportId,
    });

    return Report.findById(reportId);
  },

  async getReportWithContext(reportId) {
    const report = await Report.findById(reportId);
    if (!report) return null;

    const [timeline, nearby] = await Promise.all([
      Report.getTimeline(reportId),
      report.gps_lat ? Report.getNearby(report.gps_lat, report.gps_lng, 5, 5) : [],
    ]);

    const riskScore = AIService.calculateReportRiskScore(report);
    const sentiment = AIService.analyzeSentiment(report.description);

    return {
      ...report,
      timeline,
      nearby_reports: nearby.filter(r => r.id !== report.id),
      ai_analysis: { risk_score: riskScore, sentiment },
    };
  },

  async escalateReport(reportId, userId, reason) {
    const report = await Report.findById(reportId);
    if (!report) return null;

    await Report.update(reportId, { status: 'escalated', severity: 'critical' });

    await Report.addUpdate(reportId, {
      status: 'escalated',
      notes: `Escalated: ${reason}`,
      updated_by: userId,
    });

    // Notify admins
    await NotificationService.broadcastToRole('admin', {
      title: 'Report Escalated',
      message: `Report "${report.title}" has been escalated: ${reason}`,
      type: 'danger',
      link: `/reports/${reportId}`,
    });

    return Report.findById(reportId);
  },
};

module.exports = ReportService;
