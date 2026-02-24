-- =============================================================
-- CivicIntel Kenya — Stored Procedures
-- =============================================================

USE civicintel_kenya;

DELIMITER //

-- Get dashboard summary stats
CREATE PROCEDURE sp_dashboard_summary()
BEGIN
  SELECT
    (SELECT COUNT(*) FROM reports) AS total_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'resolved') AS resolved_reports,
    (SELECT COUNT(*) FROM reports WHERE status IN ('submitted','under_review','assigned','in_progress')) AS active_reports,
    (SELECT COUNT(*) FROM reports WHERE sla_breached = TRUE) AS sla_breaches,
    (SELECT ROUND(AVG(citizen_satisfaction), 1) FROM reports WHERE citizen_satisfaction IS NOT NULL) AS avg_satisfaction,
    (SELECT COUNT(DISTINCT county_id) FROM reports) AS counties_active,
    (SELECT COUNT(*) FROM users WHERE role = 'citizen') AS total_citizens,
    (SELECT COUNT(*) FROM security_alerts WHERE status = 'active') AS active_alerts;
END //

-- Get county analytics
CREATE PROCEDURE sp_county_analytics(IN p_county_id TINYINT UNSIGNED)
BEGIN
  SELECT
    c.name AS county_name,
    c.risk_score,
    c.service_score,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = p_county_id) AS total_reports,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = p_county_id AND r.status = 'resolved') AS resolved_reports,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = p_county_id AND r.sla_breached = TRUE) AS sla_breaches,
    (SELECT ROUND(AVG(r.ai_risk_score), 1) FROM reports r WHERE r.county_id = p_county_id) AS avg_risk_score,
    (SELECT COUNT(*) FROM security_alerts sa WHERE sa.county_id = p_county_id AND sa.status = 'active') AS active_alerts,
    (SELECT SUM(bp.allocated_amount) FROM budget_projects bp WHERE bp.county_id = p_county_id) AS total_budget,
    (SELECT SUM(bp.spent_amount) FROM budget_projects bp WHERE bp.county_id = p_county_id) AS total_spent
  FROM counties c
  WHERE c.id = p_county_id;
END //

-- Get report category breakdown
CREATE PROCEDURE sp_report_category_breakdown(IN p_county_id TINYINT UNSIGNED)
BEGIN
  SELECT
    category,
    COUNT(*) AS count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM reports WHERE (p_county_id IS NULL OR county_id = p_county_id)), 1) AS percentage
  FROM reports
  WHERE (p_county_id IS NULL OR county_id = p_county_id)
  GROUP BY category
  ORDER BY count DESC;
END //

-- Get department performance ranking
CREATE PROCEDURE sp_department_ranking()
BEGIN
  SELECT
    d.id, d.name, d.code, d.category, d.performance_score, d.response_rate,
    d.avg_resolution_days,
    COUNT(r.id) AS total_reports,
    SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count,
    SUM(CASE WHEN r.sla_breached = TRUE THEN 1 ELSE 0 END) AS sla_breach_count
  FROM departments d
  LEFT JOIN reports r ON r.assigned_department_id = d.id
  WHERE d.is_active = TRUE
  GROUP BY d.id
  ORDER BY d.performance_score DESC;
END //

-- Get risk index for all counties
CREATE PROCEDURE sp_governance_risk_index()
BEGIN
  SELECT
    c.id, c.name, c.code, c.region, c.risk_score, c.service_score,
    c.population,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = c.id AND r.status NOT IN ('resolved','closed','rejected')) AS open_reports,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = c.id AND r.sla_breached = TRUE) AS sla_breaches,
    (SELECT COUNT(*) FROM reports r WHERE r.county_id = c.id AND r.category = 'corruption') AS corruption_reports,
    (SELECT COUNT(*) FROM security_alerts sa WHERE sa.county_id = c.id AND sa.status = 'active') AS active_threats,
    (SELECT ROUND(AVG(r.citizen_satisfaction), 1) FROM reports r WHERE r.county_id = c.id AND r.citizen_satisfaction IS NOT NULL) AS citizen_satisfaction
  FROM counties c
  ORDER BY c.risk_score DESC;
END //

-- Search reports with full-text
CREATE PROCEDURE sp_search_reports(IN p_search TEXT, IN p_limit INT, IN p_offset INT)
BEGIN
  SELECT r.*, c.name AS county_name, u.full_name AS reporter_name
  FROM reports r
  JOIN counties c ON r.county_id = c.id
  LEFT JOIN users u ON r.reporter_id = u.id
  WHERE MATCH(r.title, r.description) AGAINST(p_search IN BOOLEAN MODE)
  ORDER BY r.created_at DESC
  LIMIT p_limit OFFSET p_offset;
END //

-- Recalculate county risk and service scores
CREATE PROCEDURE sp_recalculate_county_scores(IN p_county_id TINYINT UNSIGNED)
BEGIN
  DECLARE v_risk INT DEFAULT 0;
  DECLARE v_service INT DEFAULT 50;
  DECLARE v_total INT;
  DECLARE v_resolved INT;
  DECLARE v_breached INT;
  DECLARE v_corruption INT;
  DECLARE v_security INT;

  SELECT COUNT(*) INTO v_total FROM reports WHERE county_id = p_county_id;
  SELECT COUNT(*) INTO v_resolved FROM reports WHERE county_id = p_county_id AND status = 'resolved';
  SELECT COUNT(*) INTO v_breached FROM reports WHERE county_id = p_county_id AND sla_breached = TRUE;
  SELECT COUNT(*) INTO v_corruption FROM reports WHERE county_id = p_county_id AND category = 'corruption';
  SELECT COUNT(*) INTO v_security FROM security_alerts WHERE county_id = p_county_id AND status = 'active';

  IF v_total > 0 THEN
    SET v_risk = LEAST(100, ROUND(
      ((v_total - v_resolved) / v_total * 25) +
      (v_breached / GREATEST(v_total, 1) * 20) +
      (v_corruption * 2) +
      (v_security * 5)
    ));
    SET v_service = GREATEST(0, 100 - v_risk);
  END IF;

  UPDATE counties SET risk_score = v_risk, service_score = v_service WHERE id = p_county_id;
END //

DELIMITER ;
