/**
 * Analytics Controller — dashboard stats, trends, heatmaps
 */

const AnalyticsService = require('../services/analytics.service');
const { success } = require('../utils/response');

exports.getDashboard = async (req, res, next) => {
  try {
    const summary = await AnalyticsService.getDashboardSummary();
    success(res, summary);
  } catch (err) { next(err); }
};

exports.getMonthlyTrends = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 12;
    const trends = await AnalyticsService.getMonthlyTrends(months);
    success(res, trends);
  } catch (err) { next(err); }
};

exports.getCategoryBreakdown = async (req, res, next) => {
  try {
    const countyId = req.query.county_id || null;
    const breakdown = await AnalyticsService.getReportCategoryBreakdown(countyId);
    success(res, breakdown);
  } catch (err) { next(err); }
};

exports.getHeatmapData = async (req, res, next) => {
  try {
    const countyId = req.query.county_id || null;
    const data = await AnalyticsService.getReportHeatmapData(countyId);
    success(res, data);
  } catch (err) { next(err); }
};

exports.getCountyComparison = async (req, res, next) => {
  try {
    const comparison = await AnalyticsService.getCountyComparison();
    success(res, comparison);
  } catch (err) { next(err); }
};

exports.getBudgetOverview = async (req, res, next) => {
  try {
    const countyId = req.query.county_id || null;
    const overview = await AnalyticsService.getBudgetOverview(countyId);
    success(res, overview);
  } catch (err) { next(err); }
};

exports.getAlertTrends = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const trends = await AnalyticsService.getAlertTrends(months);
    success(res, trends);
  } catch (err) { next(err); }
};

exports.getUserActivity = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const activity = await AnalyticsService.getUserActivity(days);
    success(res, activity);
  } catch (err) { next(err); }
};

exports.getTopReporters = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const reporters = await AnalyticsService.getTopReporters(limit);
    success(res, reporters);
  } catch (err) { next(err); }
};
