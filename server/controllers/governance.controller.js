/**
 * Governance Controller — county analytics, risk index, department rankings
 */

const AIService = require('../services/ai.service');
const AnalyticsService = require('../services/analytics.service');
const { query } = require('../config/database');
const { success, notFound } = require('../utils/response');

exports.getCounties = async (req, res, next) => {
  try {
    const counties = await query('SELECT * FROM counties ORDER BY name');
    success(res, counties);
  } catch (err) { next(err); }
};

exports.getCountyDetail = async (req, res, next) => {
  try {
    const [county] = await query('SELECT * FROM counties WHERE id = ?', [req.params.id]);
    if (!county) return notFound(res, 'County not found');
    const analytics = await AnalyticsService.getCountyAnalytics(req.params.id);
    success(res, { ...county, analytics });
  } catch (err) { next(err); }
};

exports.getCountyRiskIndex = async (req, res, next) => {
  try {
    const risk = await AIService.calculateCountyRiskIndex(req.params.id);
    success(res, risk);
  } catch (err) { next(err); }
};

exports.getAllRiskIndices = async (req, res, next) => {
  try {
    const counties = await query('SELECT id, name FROM counties ORDER BY name');
    const indices = [];
    for (const county of counties) {
      try {
        const risk = await AIService.calculateCountyRiskIndex(county.id);
        indices.push({ ...county, ...risk });
      } catch { indices.push({ ...county, overall_risk: 0, risk_level: 'unknown' }); }
    }
    indices.sort((a, b) => b.overall_risk - a.overall_risk);
    success(res, indices);
  } catch (err) { next(err); }
};

exports.getCountyPatterns = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const patterns = await AIService.detectPatterns(req.params.id, days);
    success(res, patterns);
  } catch (err) { next(err); }
};

exports.getCountySummary = async (req, res, next) => {
  try {
    const summary = await AIService.generateCountySummary(req.params.id);
    success(res, summary);
  } catch (err) { next(err); }
};

exports.getDepartmentRanking = async (req, res, next) => {
  try {
    const ranking = await AnalyticsService.getDepartmentRanking();
    success(res, ranking);
  } catch (err) { next(err); }
};

exports.getServiceDelivery = async (req, res, next) => {
  try {
    const countyId = req.query.county_id || null;
    const [resolution, performance] = await Promise.all([
      AnalyticsService.getResolutionTimeline(countyId),
      AnalyticsService.getDepartmentPerformance(),
    ]);
    success(res, { resolution_timeline: resolution, department_performance: performance });
  } catch (err) { next(err); }
};

exports.getRiskHistory = async (req, res, next) => {
  try {
    const history = await AnalyticsService.getGovernanceRiskHistory(req.params.id, parseInt(req.query.limit) || 12);
    success(res, history);
  } catch (err) { next(err); }
};

exports.getCountyComparison = async (req, res, next) => {
  try {
    const comparison = await AnalyticsService.getCountyComparison();
    success(res, comparison);
  } catch (err) { next(err); }
};
