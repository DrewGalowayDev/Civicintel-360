/**
 * AI Risk Scoring & Analysis Service
 * Implements composite risk scoring, pattern detection, and sentiment analysis
 */

const { query } = require('../config/database');
const logger = require('../utils/logger');

// Category weights for risk calculation
const CATEGORY_WEIGHTS = {
  corruption: 0.95,
  security: 0.90,
  infrastructure: 0.70,
  healthcare: 0.85,
  education: 0.75,
  water: 0.80,
  environment: 0.65,
  governance: 0.75,
  transport: 0.60,
  agriculture: 0.55,
  housing: 0.50,
  other: 0.40,
};

const STATUS_WEIGHTS = {
  pending: 0.3,
  investigating: 0.5,
  in_progress: 0.4,
  resolved: -0.2,
  closed: -0.3,
  escalated: 0.8,
};

const PRIORITY_MULTIPLIER = {
  critical: 2.0,
  high: 1.5,
  medium: 1.0,
  low: 0.5,
};

const AIService = {
  /**
   * Calculate risk score for a single report (0-100)
   */
  calculateReportRiskScore(report) {
    const categoryWeight = CATEGORY_WEIGHTS[report.category] || 0.4;
    const statusWeight = STATUS_WEIGHTS[report.status] || 0.3;
    const priorityMul = PRIORITY_MULTIPLIER[report.priority] || 1.0;

    // Base score from category relevance
    let score = categoryWeight * 40;

    // Status factor
    score += statusWeight * 20;

    // Priority multiplier
    score *= priorityMul;

    // Recency boost (reports in last 7 days get up to +15)
    if (report.created_at) {
      const daysSince = (Date.now() - new Date(report.created_at).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince <= 7) score += 15 * (1 - daysSince / 7);
    }

    // Upvote engagement boost (max +10)
    if (report.upvote_count) {
      score += Math.min(report.upvote_count * 0.5, 10);
    }

    // Verification boost
    if (report.is_verified) score += 5;

    // Evidence boost
    if (report.evidence_urls && JSON.parse(report.evidence_urls || '[]').length > 0) {
      score += 5;
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  },

  /**
   * Calculate Governance Risk Index for a county (0-100)
   * Composite of: report density, resolution rate, budget absorption, threat level
   */
  async calculateCountyRiskIndex(countyId) {
    try {
      // Report density score
      const [reportStats] = await query(
        `SELECT
          COUNT(*) AS total_reports,
          SUM(CASE WHEN status IN ('pending','investigating','escalated') THEN 1 ELSE 0 END) AS open_reports,
          SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_reports,
          SUM(CASE WHEN category = 'corruption' THEN 1 ELSE 0 END) AS corruption_reports,
          SUM(CASE WHEN priority IN ('critical','high') THEN 1 ELSE 0 END) AS high_priority,
          SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS recent_reports,
          AVG(CASE WHEN status = 'resolved' THEN TIMESTAMPDIFF(HOUR, created_at, updated_at) ELSE NULL END) AS avg_resolution_hours
        FROM reports WHERE county_id = ?`,
        [countyId]
      );

      // Budget absorption
      const [budgetStats] = await query(
        `SELECT
          SUM(allocated_amount) AS total_allocated,
          SUM(spent_amount) AS total_spent,
          SUM(CASE WHEN status = 'stalled' THEN 1 ELSE 0 END) AS stalled_projects,
          COUNT(*) AS total_projects
        FROM budget_projects WHERE county_id = ?`,
        [countyId]
      );

      // Active security threats
      const [threatStats] = await query(
        `SELECT COUNT(*) AS active_threats,
         SUM(CASE WHEN threat_level IN ('critical','high') THEN 1 ELSE 0 END) AS high_threats
        FROM security_alerts
        WHERE county_id = ? AND status IN ('active','monitoring')`,
        [countyId]
      );

      const totalReports = parseInt(reportStats.total_reports) || 0;
      const openReports = parseInt(reportStats.open_reports) || 0;
      const corruptionReports = parseInt(reportStats.corruption_reports) || 0;
      const recentReports = parseInt(reportStats.recent_reports) || 0;
      const highPriority = parseInt(reportStats.high_priority) || 0;
      const resolvedReports = parseInt(reportStats.resolved_reports) || 0;
      const avgResolutionHrs = parseFloat(reportStats.avg_resolution_hours) || 0;

      const totalAllocated = parseFloat(budgetStats.total_allocated) || 1;
      const totalSpent = parseFloat(budgetStats.total_spent) || 0;
      const stalledProjects = parseInt(budgetStats.stalled_projects) || 0;

      const activeThreats = parseInt(threatStats.active_threats) || 0;
      const highThreats = parseInt(threatStats.high_threats) || 0;

      // Component scores (each 0-25, total 0-100)
      // 1. Civic Issues Score (report burden)
      let civicScore = 0;
      if (totalReports > 0) {
        const openRatio = openReports / Math.max(totalReports, 1);
        const corruptionRatio = corruptionReports / Math.max(totalReports, 1);
        civicScore = (openRatio * 10) + (corruptionRatio * 8) + Math.min(recentReports * 0.3, 4) + Math.min(highPriority * 0.5, 3);
      }

      // 2. Service Delivery Score (resolution efficiency)
      let serviceScore = 0;
      const resolutionRate = totalReports > 0 ? resolvedReports / totalReports : 1;
      serviceScore = (1 - resolutionRate) * 15;
      if (avgResolutionHrs > 168) serviceScore += 5; // >1 week avg
      if (avgResolutionHrs > 720) serviceScore += 5; // >1 month avg

      // 3. Financial Score (budget health)
      let financialScore = 0;
      const absorptionRate = totalSpent / totalAllocated;
      if (absorptionRate < 0.3) financialScore += 10;
      else if (absorptionRate < 0.5) financialScore += 5;
      financialScore += Math.min(stalledProjects * 2, 10);

      // 4. Security Score
      let securityScore = 0;
      securityScore += Math.min(activeThreats * 3, 12);
      securityScore += Math.min(highThreats * 5, 13);

      const totalRisk = Math.round(Math.min(100,
        Math.min(civicScore, 25) + Math.min(serviceScore, 25) +
        Math.min(financialScore, 25) + Math.min(securityScore, 25)
      ));

      const riskLevel = totalRisk >= 75 ? 'critical' : totalRisk >= 50 ? 'high' : totalRisk >= 25 ? 'medium' : 'low';

      return {
        county_id: countyId,
        overall_risk: totalRisk,
        risk_level: riskLevel,
        components: {
          civic_issues: Math.round(Math.min(civicScore, 25)),
          service_delivery: Math.round(Math.min(serviceScore, 25)),
          financial_health: Math.round(Math.min(financialScore, 25)),
          security: Math.round(Math.min(securityScore, 25)),
        },
        metrics: {
          total_reports: totalReports,
          open_reports: openReports,
          resolution_rate: Math.round(resolutionRate * 100),
          budget_absorption: Math.round(absorptionRate * 100),
          active_threats: activeThreats,
          avg_resolution_hours: Math.round(avgResolutionHrs),
        },
      };
    } catch (err) {
      logger.error('Error calculating county risk index', { countyId, error: err.message });
      throw err;
    }
  },

  /**
   * Detect patterns in reports for a county
   */
  async detectPatterns(countyId, days = 30) {
    try {
      // Category frequency spike detection
      const categoryTrends = await query(
        `SELECT category,
          SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL ? DAY) THEN 1 ELSE 0 END) AS recent,
          SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL ? DAY) AND created_at < DATE_SUB(NOW(), INTERVAL ? DAY) THEN 1 ELSE 0 END) AS previous
        FROM reports WHERE county_id = ?
        GROUP BY category`,
        [days, days * 2, days, countyId]
      );

      const patterns = [];

      for (const row of categoryTrends) {
        const recent = parseInt(row.recent) || 0;
        const previous = parseInt(row.previous) || 1;
        const changeRate = ((recent - previous) / previous) * 100;

        if (changeRate > 50 && recent >= 3) {
          patterns.push({
            type: 'category_spike',
            category: row.category,
            severity: changeRate > 200 ? 'critical' : changeRate > 100 ? 'high' : 'medium',
            change_percentage: Math.round(changeRate),
            recent_count: recent,
            message: `${row.category} reports increased by ${Math.round(changeRate)}% in the last ${days} days`,
          });
        }
      }

      // Geographic clustering
      const clusters = await query(
        `SELECT ROUND(gps_lat, 2) AS lat_cluster, ROUND(gps_lng, 2) AS lng_cluster,
          COUNT(*) AS cluster_count, GROUP_CONCAT(DISTINCT category) AS categories
        FROM reports
        WHERE county_id = ? AND gps_lat IS NOT NULL
          AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY lat_cluster, lng_cluster
        HAVING cluster_count >= 3
        ORDER BY cluster_count DESC
        LIMIT 5`,
        [countyId, days]
      );

      for (const cluster of clusters) {
        patterns.push({
          type: 'geographic_cluster',
          location: { lat: parseFloat(cluster.lat_cluster), lng: parseFloat(cluster.lng_cluster) },
          report_count: parseInt(cluster.cluster_count),
          categories: cluster.categories.split(','),
          severity: cluster.cluster_count >= 10 ? 'high' : 'medium',
          message: `${cluster.cluster_count} reports clustered in area (${cluster.lat_cluster}, ${cluster.lng_cluster})`,
        });
      }

      // Repeat offender locations
      const repeatLocations = await query(
        `SELECT location, COUNT(*) AS count, GROUP_CONCAT(DISTINCT category) AS categories
        FROM reports
        WHERE county_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY location
        HAVING count >= 3
        ORDER BY count DESC
        LIMIT 5`,
        [countyId, days]
      );

      for (const loc of repeatLocations) {
        patterns.push({
          type: 'repeat_location',
          location_name: loc.location,
          report_count: parseInt(loc.count),
          categories: loc.categories.split(','),
          severity: loc.count >= 5 ? 'high' : 'medium',
          message: `${loc.count} reports from "${loc.location}" in ${days} days`,
        });
      }

      return patterns.sort((a, b) => {
        const sev = { critical: 3, high: 2, medium: 1, low: 0 };
        return (sev[b.severity] || 0) - (sev[a.severity] || 0);
      });
    } catch (err) {
      logger.error('Error detecting patterns', { countyId, error: err.message });
      return [];
    }
  },

  /**
   * Simple keyword-based sentiment analysis (no external API needed)
   */
  analyzeSentiment(text) {
    if (!text) return { score: 0, label: 'neutral' };

    const negative = ['corrupt', 'stolen', 'theft', 'fraud', 'dangerous', 'collapsed', 'broken',
      'horrible', 'terrible', 'worst', 'death', 'killed', 'threat', 'violence', 'criminal',
      'scam', 'waste', 'neglect', 'failure', 'bribe', 'extortion', 'abuse', 'harassment'];
    const positive = ['improved', 'fixed', 'resolved', 'great', 'excellent', 'working', 'progress',
      'development', 'complete', 'success', 'thanked', 'appreciate', 'quality', 'clean', 'safe'];

    const words = text.toLowerCase().split(/\s+/);
    let score = 0;
    for (const word of words) {
      if (negative.some(n => word.includes(n))) score -= 1;
      if (positive.some(p => word.includes(p))) score += 1;
    }

    const normalized = Math.max(-1, Math.min(1, score / Math.max(words.length * 0.1, 1)));
    const label = normalized <= -0.3 ? 'negative' : normalized >= 0.3 ? 'positive' : 'neutral';

    return { score: Math.round(normalized * 100) / 100, label, word_count: words.length };
  },

  /**
   * Generate AI summary of county situation
   */
  async generateCountySummary(countyId) {
    const risk = await this.calculateCountyRiskIndex(countyId);
    const patterns = await this.detectPatterns(countyId);

    const [countyInfo] = await query('SELECT name FROM counties WHERE id = ?', [countyId]);

    const warnings = [];
    if (risk.components.civic_issues > 15) warnings.push('High volume of unresolved civic issues');
    if (risk.components.service_delivery > 15) warnings.push('Poor service delivery performance');
    if (risk.components.financial_health > 15) warnings.push('Budget absorption concerns');
    if (risk.components.security > 15) warnings.push('Active security threats require attention');

    return {
      county: countyInfo?.name || `County #${countyId}`,
      risk_index: risk,
      patterns: patterns.slice(0, 5),
      warnings,
      recommendation: risk.overall_risk >= 75
        ? 'Immediate intervention required. Multiple risk factors at critical levels.'
        : risk.overall_risk >= 50
          ? 'Elevated risk. Focused attention on key areas recommended.'
          : risk.overall_risk >= 25
            ? 'Moderate risk. Continue monitoring and address flagged issues.'
            : 'Low risk. Maintain current governance practices.',
    };
  },
};

module.exports = AIService;
