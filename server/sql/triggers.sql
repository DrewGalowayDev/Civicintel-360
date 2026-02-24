-- =============================================================
-- CivicIntel Kenya — Triggers (Audit Logging)
-- =============================================================

USE civicintel_kenya;

DELIMITER //

-- Log report status changes
CREATE TRIGGER trg_report_status_change
AFTER UPDATE ON reports
FOR EACH ROW
BEGIN
  IF OLD.status != NEW.status THEN
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
    VALUES (
      NEW.assigned_officer_id,
      'status_change',
      'reports',
      NEW.id,
      JSON_OBJECT('status', OLD.status),
      JSON_OBJECT('status', NEW.status)
    );
  END IF;
END //

-- Log new reports
CREATE TRIGGER trg_report_created
AFTER INSERT ON reports
FOR EACH ROW
BEGIN
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (
    NEW.reporter_id,
    'create',
    'reports',
    NEW.id,
    JSON_OBJECT('title', NEW.title, 'category', NEW.category, 'county_id', NEW.county_id)
  );
END //

-- Log alert changes
CREATE TRIGGER trg_alert_status_change
AFTER UPDATE ON security_alerts
FOR EACH ROW
BEGIN
  IF OLD.status != NEW.status OR OLD.threat_level != NEW.threat_level THEN
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
    VALUES (
      NEW.issued_by,
      'update',
      'security_alerts',
      NEW.id,
      JSON_OBJECT('status', OLD.status, 'threat_level', OLD.threat_level),
      JSON_OBJECT('status', NEW.status, 'threat_level', NEW.threat_level)
    );
  END IF;
END //

-- Log user role changes
CREATE TRIGGER trg_user_role_change
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
  IF OLD.role != NEW.role THEN
    INSERT INTO audit_logs (action, entity_type, entity_id, old_values, new_values)
    VALUES (
      'role_change',
      'users',
      NEW.id,
      JSON_OBJECT('role', OLD.role),
      JSON_OBJECT('role', NEW.role)
    );
  END IF;
END //

DELIMITER ;
