-- =============================================================
-- CivicIntel Kenya — Complete Database Schema
-- MySQL 8.0+
-- =============================================================

CREATE DATABASE IF NOT EXISTS civicintel_kenya
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE civicintel_kenya;

-- ---------- Counties (all 47 Kenya counties) ----------
CREATE TABLE counties (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(5) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  governor_name VARCHAR(150),
  region ENUM('Nairobi','Central','Coast','Eastern','North Eastern','Nyanza','Rift Valley','Western') NOT NULL,
  population INT UNSIGNED,
  area_km2 DECIMAL(10,2),
  headquarters VARCHAR(100),
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  risk_score TINYINT UNSIGNED DEFAULT 0 COMMENT '0-100 governance risk',
  service_score TINYINT UNSIGNED DEFAULT 0 COMMENT '0-100 service delivery',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------- Users ----------
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE,
  national_id VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('citizen','officer','analyst','security','admin','super_admin') DEFAULT 'citizen',
  department_id INT UNSIGNED,
  county_id TINYINT UNSIGNED,
  subcounty VARCHAR(100),
  ward VARCHAR(100),
  avatar_url VARCHAR(500),
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  verification_token VARCHAR(255),
  reset_token VARCHAR(255),
  reset_token_expiry DATETIME,
  last_login DATETIME,
  login_count INT DEFAULT 0,
  notification_preferences JSON,
  refresh_token TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_county (county_id),
  INDEX idx_email (email),
  FOREIGN KEY (county_id) REFERENCES counties(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Departments ----------
CREATE TABLE departments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  ministry VARCHAR(150),
  category ENUM('infrastructure','health','education','water','security','finance','land','environment','social','governance') NOT NULL,
  performance_score TINYINT UNSIGNED DEFAULT 50 COMMENT '0-100',
  response_rate DECIMAL(5,2) DEFAULT 0 COMMENT 'Percentage responded',
  avg_resolution_days DECIMAL(5,1),
  head_name VARCHAR(150),
  head_email VARCHAR(255),
  county_id TINYINT UNSIGNED COMMENT 'NULL = national',
  budget_kes BIGINT UNSIGNED COMMENT 'Annual budget KES',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (county_id) REFERENCES counties(id) ON DELETE SET NULL,
  INDEX idx_category (category),
  INDEX idx_performance (performance_score)
) ENGINE=InnoDB;

-- Add FK for users.department_id after departments table exists
ALTER TABLE users ADD FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

-- ---------- Reports ----------
CREATE TABLE reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(20) UNIQUE NOT NULL COMMENT 'CIV-2024-XXXXX',
  title VARCHAR(300) NOT NULL,
  description TEXT NOT NULL,
  category ENUM(
    'roads_infrastructure','water_sanitation','health_services',
    'education','electricity','security_crime','corruption',
    'land_disputes','environment','public_transport',
    'social_services','governance_maladministration','other'
  ) NOT NULL,
  subcategory VARCHAR(100),
  severity ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
  status ENUM(
    'submitted','under_review','assigned','in_progress',
    'resolved','rejected','escalated','closed'
  ) DEFAULT 'submitted',
  is_anonymous BOOLEAN DEFAULT FALSE,
  reporter_id INT UNSIGNED COMMENT 'NULL if anonymous',
  anonymous_token VARCHAR(64) COMMENT 'For tracking anonymous reports',
  county_id TINYINT UNSIGNED NOT NULL,
  subcounty VARCHAR(100),
  ward VARCHAR(100),
  location_description TEXT,
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  assigned_department_id INT UNSIGNED,
  assigned_officer_id INT UNSIGNED,
  assigned_at DATETIME,
  resolved_at DATETIME,
  resolution_notes TEXT,
  rejection_reason TEXT,
  ai_risk_score TINYINT UNSIGNED DEFAULT 0 COMMENT '0-100 AI urgency',
  ai_sentiment ENUM('positive','neutral','negative','urgent') DEFAULT 'neutral',
  ai_tags JSON COMMENT 'AI-extracted keywords',
  ai_duplicate_flag BOOLEAN DEFAULT FALSE,
  ai_related_report_ids JSON,
  citizen_satisfaction TINYINT UNSIGNED COMMENT '1-5',
  citizen_feedback TEXT,
  view_count INT UNSIGNED DEFAULT 0,
  upvote_count INT UNSIGNED DEFAULT 0,
  media_urls JSON COMMENT 'Array of file URLs',
  is_featured BOOLEAN DEFAULT FALSE,
  source ENUM('web','mobile','ussd','sms','api','ecitizen') DEFAULT 'web',
  escalation_count TINYINT UNSIGNED DEFAULT 0,
  last_escalated_at DATETIME,
  sla_deadline DATETIME,
  sla_breached BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (county_id) REFERENCES counties(id),
  FOREIGN KEY (assigned_department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_officer_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_county (county_id),
  INDEX idx_severity (severity),
  INDEX idx_ai_risk (ai_risk_score),
  INDEX idx_created (created_at),
  INDEX idx_geo (lat, lng),
  INDEX idx_reporter (reporter_id),
  INDEX idx_anonymous_token (anonymous_token),
  FULLTEXT INDEX ft_search (title, description)
) ENGINE=InnoDB;

-- ---------- Report Updates / Timeline ----------
CREATE TABLE report_updates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_id INT UNSIGNED NOT NULL,
  author_id INT UNSIGNED,
  update_type ENUM('status_change','comment','assignment','escalation','resolution','rejection','media_added','system') NOT NULL,
  old_status ENUM('submitted','under_review','assigned','in_progress','resolved','rejected','escalated','closed'),
  new_status ENUM('submitted','under_review','assigned','in_progress','resolved','rejected','escalated','closed'),
  content TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  is_official BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_report (report_id)
) ENGINE=InnoDB;

-- ---------- Security Alerts ----------
CREATE TABLE security_alerts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alert_code VARCHAR(20) UNIQUE NOT NULL,
  title VARCHAR(300) NOT NULL,
  description TEXT NOT NULL,
  alert_type ENUM(
    'conflict','election_violence','terrorism','civil_unrest',
    'crime_surge','disaster','public_health_emergency',
    'infrastructure_sabotage','border_incident','other'
  ) NOT NULL,
  threat_level ENUM('green','yellow','orange','red') DEFAULT 'yellow',
  status ENUM('active','monitoring','resolved','false_alarm') DEFAULT 'active',
  county_id TINYINT UNSIGNED,
  subcounty VARCHAR(100),
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  radius_km DECIMAL(5,2),
  affected_population INT UNSIGNED,
  issued_by INT UNSIGNED NOT NULL,
  issuing_agency VARCHAR(100),
  response_agency JSON,
  evidence_urls JSON,
  source_report_ids JSON,
  ai_confidence_score TINYINT UNSIGNED,
  verified_by INT UNSIGNED,
  verified_at DATETIME,
  resolved_at DATETIME,
  resolution_notes TEXT,
  public_advisory TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (county_id) REFERENCES counties(id) ON DELETE SET NULL,
  FOREIGN KEY (issued_by) REFERENCES users(id),
  FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_threat_level (threat_level),
  INDEX idx_status (status),
  INDEX idx_type (alert_type),
  INDEX idx_county (county_id),
  INDEX idx_geo (lat, lng)
) ENGINE=InnoDB;

-- ---------- Budget Projects ----------
CREATE TABLE budget_projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(300) NOT NULL,
  description TEXT,
  department_id INT UNSIGNED NOT NULL,
  county_id TINYINT UNSIGNED,
  category ENUM('infrastructure','social','health','education','security','environment','governance','technology','agriculture') NOT NULL,
  allocated_amount BIGINT UNSIGNED NOT NULL COMMENT 'KES',
  disbursed_amount BIGINT UNSIGNED DEFAULT 0,
  spent_amount BIGINT UNSIGNED DEFAULT 0,
  status ENUM('planned','approved','tendering','active','on_hold','completed','cancelled','stalled') DEFAULT 'planned',
  contractor_name VARCHAR(200),
  contractor_id VARCHAR(50),
  start_date DATE,
  expected_end_date DATE,
  actual_end_date DATE,
  completion_percentage TINYINT UNSIGNED DEFAULT 0,
  ward_beneficiaries JSON,
  gps_lat DECIMAL(10,7),
  gps_lng DECIMAL(10,7),
  photos_urls JSON,
  documents_urls JSON,
  vision2030_pillar ENUM('economic','social','political'),
  sdg_goal TINYINT UNSIGNED,
  milestone_tracker JSON,
  audit_flags JSON,
  created_by INT UNSIGNED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (county_id) REFERENCES counties(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_county (county_id),
  INDEX idx_department (department_id)
) ENGINE=InnoDB;

-- ---------- Notifications ----------
CREATE TABLE notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED,
  anonymous_token VARCHAR(64),
  type ENUM('report_update','alert','system','digest','escalation','assignment','resolution','feedback_request') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  reference_id INT UNSIGNED,
  reference_type VARCHAR(50),
  is_read BOOLEAN DEFAULT FALSE,
  read_at DATETIME,
  channel ENUM('in_app','email','sms','push') DEFAULT 'in_app',
  sent_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read),
  INDEX idx_type (type)
) ENGINE=InnoDB;

-- ---------- Audit Log ----------
CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INT UNSIGNED,
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_action (action),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- ---------- Corruption Reports ----------
CREATE TABLE corruption_reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tracking_code VARCHAR(64) UNIQUE NOT NULL,
  allegation_type ENUM(
    'bribery','embezzlement','tender_fraud','ghost_workers',
    'land_grabbing','nepotism','abuse_of_office','police_extortion',
    'permit_extortion','other'
  ) NOT NULL,
  accused_entity VARCHAR(300) NOT NULL,
  accused_position VARCHAR(150),
  accused_department VARCHAR(150),
  county_id TINYINT UNSIGNED,
  incident_description TEXT NOT NULL,
  estimated_amount BIGINT,
  incident_date DATE,
  evidence_hash VARCHAR(255),
  witness_count TINYINT UNSIGNED,
  status ENUM('received','under_investigation','forwarded_to_eacc','action_taken','closed','unsubstantiated') DEFAULT 'received',
  investigating_officer_id INT UNSIGNED,
  investigation_notes TEXT,
  forwarded_to VARCHAR(100),
  forwarded_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (county_id) REFERENCES counties(id) ON DELETE SET NULL,
  FOREIGN KEY (investigating_officer_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Rapid Responses ----------
CREATE TABLE rapid_responses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alert_id INT UNSIGNED NOT NULL,
  response_unit VARCHAR(200) NOT NULL,
  unit_type ENUM('police','military','ambulance','fire','disaster','ngo','county_rapid','other') NOT NULL,
  officers_deployed INT UNSIGNED,
  vehicles_deployed INT UNSIGNED,
  deployment_time DATETIME,
  arrival_time DATETIME,
  departure_time DATETIME,
  response_notes TEXT,
  outcome ENUM('contained','resolved','escalated','withdrawn','ongoing') DEFAULT 'ongoing',
  commanding_officer VARCHAR(150),
  created_by INT UNSIGNED,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (alert_id) REFERENCES security_alerts(id),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Governance Risk History ----------
CREATE TABLE governance_risk_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  county_id TINYINT UNSIGNED NOT NULL,
  department_id INT UNSIGNED,
  risk_score TINYINT UNSIGNED NOT NULL,
  service_score TINYINT UNSIGNED NOT NULL,
  corruption_index TINYINT UNSIGNED,
  security_index TINYINT UNSIGNED,
  budget_compliance_score TINYINT UNSIGNED,
  open_reports_count INT UNSIGNED,
  overdue_reports_count INT UNSIGNED,
  avg_resolution_days DECIMAL(5,1),
  citizen_satisfaction_avg DECIMAL(3,1),
  snapshot_date DATE NOT NULL,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (county_id) REFERENCES counties(id),
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_county_date (county_id, snapshot_date)
) ENGINE=InnoDB;

-- ---------- System Settings ----------
CREATE TABLE system_settings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type ENUM('string','number','boolean','json') DEFAULT 'string',
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  updated_by INT UNSIGNED,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Report Upvotes ----------
CREATE TABLE report_upvotes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_upvote (report_id, user_id)
) ENGINE=InnoDB;
