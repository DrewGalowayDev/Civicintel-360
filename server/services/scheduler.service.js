/**
 * Scheduler Service — cron jobs for risk recalculation, notifications, cleanup
 */

const cron = require('node-cron');
const { query } = require('../config/database');
const AIService = require('./ai.service');
const logger = require('../utils/logger');

const SchedulerService = {
  jobs: [],

  start() {
    logger.info('Starting scheduler service');

    // Recalculate county risk indices every 6 hours
    this.jobs.push(
      cron.schedule('0 */6 * * *', async () => {
        logger.info('Running county risk recalculation');
        try {
          const counties = await query('SELECT id FROM counties');
          for (const county of counties) {
            const risk = await AIService.calculateCountyRiskIndex(county.id);
            await query(
              `INSERT INTO governance_risk_history (county_id, overall_risk, civic_score, service_score, financial_score, security_score, snapshot_date)
               VALUES (?, ?, ?, ?, ?, ?, CURDATE())
               ON DUPLICATE KEY UPDATE overall_risk = VALUES(overall_risk),
               civic_score = VALUES(civic_score), service_score = VALUES(service_score),
               financial_score = VALUES(financial_score), security_score = VALUES(security_score)`,
              [county.id, risk.overall_risk, risk.components.civic_issues,
               risk.components.service_delivery, risk.components.financial_health, risk.components.security]
            );

            // Update county governance score
            await query(
              'UPDATE counties SET governance_score = ? WHERE id = ?',
              [100 - risk.overall_risk, county.id]
            );
          }
          logger.info(`Risk scores recalculated for ${counties.length} counties`);
        } catch (err) {
          logger.error('Risk recalculation failed', { error: err.message });
        }
      })
    );

    // Clean up expired refresh tokens daily at 2am
    this.jobs.push(
      cron.schedule('0 2 * * *', async () => {
        try {
          const result = await query(
            `UPDATE users SET refresh_token = NULL, refresh_token_expires = NULL
             WHERE refresh_token_expires < NOW()`
          );
          logger.info(`Cleaned ${result.affectedRows} expired refresh tokens`);
        } catch (err) {
          logger.error('Token cleanup failed', { error: err.message });
        }
      })
    );

    // Auto-escalate stale reports (pending > 14 days) — daily at 8am EAT
    this.jobs.push(
      cron.schedule('0 5 * * *', async () => {
        try {
          const staleReports = await query(
            `SELECT id, title FROM reports
             WHERE status = 'pending'
               AND created_at < DATE_SUB(NOW(), INTERVAL 14 DAY)
               AND severity != 'critical'`
          );
          for (const report of staleReports) {
            await query(
              `UPDATE reports SET severity = 'high', status = 'escalated' WHERE id = ?`,
              [report.id]
            );
            logger.info(`Auto-escalated stale report: ${report.id}`);
          }
          if (staleReports.length) {
            logger.info(`Auto-escalated ${staleReports.length} stale reports`);
          }
        } catch (err) {
          logger.error('Auto-escalation failed', { error: err.message });
        }
      })
    );

    // Clean old notifications (> 90 days, read) — weekly Sunday 3am
    this.jobs.push(
      cron.schedule('0 0 * * 0', async () => {
        try {
          const result = await query(
            `DELETE FROM notifications
             WHERE is_read = TRUE AND created_at < DATE_SUB(NOW(), INTERVAL 90 DAY)`
          );
          logger.info(`Cleaned ${result.affectedRows} old notifications`);
        } catch (err) {
          logger.error('Notification cleanup failed', { error: err.message });
        }
      })
    );

    // Pattern detection for all counties — daily at 6am EAT
    this.jobs.push(
      cron.schedule('0 3 * * *', async () => {
        try {
          const counties = await query('SELECT id, name FROM counties');
          let totalPatterns = 0;
          for (const county of counties) {
            const patterns = await AIService.detectPatterns(county.id, 14);
            totalPatterns += patterns.length;
            // Log critical patterns
            const critical = patterns.filter(p => p.severity === 'critical');
            for (const p of critical) {
              logger.warn('Critical pattern detected', { county: county.name, pattern: p.message });
            }
          }
          logger.info(`Pattern detection complete: ${totalPatterns} patterns across ${counties.length} counties`);
        } catch (err) {
          logger.error('Pattern detection failed', { error: err.message });
        }
      })
    );

    logger.info(`Scheduler started with ${this.jobs.length} jobs`);
  },

  stop() {
    for (const job of this.jobs) {
      job.stop();
    }
    this.jobs = [];
    logger.info('Scheduler stopped');
  },
};

module.exports = SchedulerService;
