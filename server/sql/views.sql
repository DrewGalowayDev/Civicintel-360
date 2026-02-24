-- =============================================================
-- CivicIntel Kenya — Views for Dashboard Aggregations
-- =============================================================

USE civicintel_kenya;

-- Report summary by county
CREATE OR REPLACE VIEW v_county_report_summary AS
SELECT
  c.id AS county_id,
  c.name AS county_name,
  c.region,
  c.risk_score,
  c.service_score,
  COUNT(r.id) AS total_reports,
  SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count,
  SUM(CASE WHEN r.status IN ('submitted','under_review') THEN 1 ELSE 0 END) AS pending_count,
  SUM(CASE WHEN r.sla_breached = TRUE THEN 1 ELSE 0 END) AS sla_breaches,
  ROUND(AVG(r.ai_risk_score), 1) AS avg_risk_score,
  ROUND(AVG(r.citizen_satisfaction), 1) AS avg_satisfaction
FROM counties c
LEFT JOIN reports r ON r.county_id = c.id
GROUP BY c.id;

-- Department performance overview
CREATE OR REPLACE VIEW v_department_performance AS
SELECT
  d.id,
  d.name,
  d.code,
  d.category,
  d.performance_score,
  d.response_rate,
  d.avg_resolution_days,
  d.budget_kes,
  COUNT(r.id) AS total_assigned_reports,
  SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) AS resolved_reports,
  SUM(CASE WHEN r.sla_breached = TRUE THEN 1 ELSE 0 END) AS breached_reports,
  ROUND(SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) * 100.0 / GREATEST(COUNT(r.id), 1), 1) AS resolution_rate
FROM departments d
LEFT JOIN reports r ON r.assigned_department_id = d.id
WHERE d.is_active = TRUE
GROUP BY d.id;

-- Active security threats summary
CREATE OR REPLACE VIEW v_active_threats AS
SELECT
  sa.id,
  sa.alert_code,
  sa.title,
  sa.alert_type,
  sa.threat_level,
  sa.status,
  sa.lat,
  sa.lng,
  sa.radius_km,
  sa.affected_population,
  c.name AS county_name,
  sa.issuing_agency,
  sa.ai_confidence_score,
  sa.created_at,
  DATEDIFF(NOW(), sa.created_at) AS days_active
FROM security_alerts sa
LEFT JOIN counties c ON sa.county_id = c.id
WHERE sa.status IN ('active', 'monitoring')
ORDER BY
  FIELD(sa.threat_level, 'red', 'orange', 'yellow', 'green'),
  sa.created_at DESC;

-- Budget overview by county
CREATE OR REPLACE VIEW v_budget_county_overview AS
SELECT
  c.id AS county_id,
  c.name AS county_name,
  COUNT(bp.id) AS project_count,
  SUM(bp.allocated_amount) AS total_allocated,
  SUM(bp.disbursed_amount) AS total_disbursed,
  SUM(bp.spent_amount) AS total_spent,
  ROUND(SUM(bp.spent_amount) * 100.0 / GREATEST(SUM(bp.allocated_amount), 1), 1) AS absorption_rate,
  ROUND(AVG(bp.completion_percentage), 1) AS avg_completion,
  SUM(CASE WHEN bp.status = 'stalled' THEN 1 ELSE 0 END) AS stalled_projects
FROM counties c
LEFT JOIN budget_projects bp ON bp.county_id = c.id
GROUP BY c.id;

-- Monthly report trends
CREATE OR REPLACE VIEW v_monthly_report_trends AS
SELECT
  DATE_FORMAT(created_at, '%Y-%m') AS month,
  COUNT(*) AS total_reports,
  SUM(CASE WHEN category = 'corruption' THEN 1 ELSE 0 END) AS corruption_reports,
  SUM(CASE WHEN category = 'security_crime' THEN 1 ELSE 0 END) AS security_reports,
  SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) AS critical_reports,
  SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_reports,
  ROUND(AVG(ai_risk_score), 1) AS avg_risk_score
FROM reports
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY month DESC;

-- User activity summary
CREATE OR REPLACE VIEW v_user_activity AS
SELECT
  u.id,
  u.full_name,
  u.role,
  u.county_id,
  c.name AS county_name,
  u.last_login,
  u.login_count,
  (SELECT COUNT(*) FROM reports r WHERE r.reporter_id = u.id) AS reports_submitted,
  (SELECT COUNT(*) FROM reports r WHERE r.assigned_officer_id = u.id) AS reports_assigned,
  (SELECT COUNT(*) FROM reports r WHERE r.assigned_officer_id = u.id AND r.status = 'resolved') AS reports_resolved
FROM users u
LEFT JOIN counties c ON u.county_id = c.id;
