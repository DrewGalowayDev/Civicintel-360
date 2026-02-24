/**
 * Constants — Kenya counties, categories, roles, status etc.
 */

export const KENYA_CENTER = { lat: 0.0236, lng: 37.9062 };
export const KENYA_BOUNDS = [[-4.72, 33.91], [5.02, 41.91]];
export const DEFAULT_ZOOM = 6;

export const REPORT_CATEGORIES = [
  { value: 'corruption', label: 'Corruption', icon: '🏛️', color: '#BB0000' },
  { value: 'infrastructure', label: 'Infrastructure', icon: '🏗️', color: '#F59E0B' },
  { value: 'healthcare', label: 'Healthcare', icon: '🏥', color: '#EF4444' },
  { value: 'education', label: 'Education', icon: '📚', color: '#8B5CF6' },
  { value: 'water', label: 'Water & Sanitation', icon: '💧', color: '#3B82F6' },
  { value: 'security', label: 'Security', icon: '🛡️', color: '#F97316' },
  { value: 'environment', label: 'Environment', icon: '🌿', color: '#10B981' },
  { value: 'governance', label: 'Governance', icon: '⚖️', color: '#6366F1' },
  { value: 'transport', label: 'Transport', icon: '🚗', color: '#14B8A6' },
  { value: 'agriculture', label: 'Agriculture', icon: '🌾', color: '#84CC16' },
  { value: 'housing', label: 'Housing', icon: '🏠', color: '#A855F7' },
  { value: 'other', label: 'Other', icon: '📋', color: '#6B7280' },
];

export const REPORT_STATUS = [
  { value: 'pending', label: 'Pending', color: '#EAB308' },
  { value: 'investigating', label: 'Investigating', color: '#3B82F6' },
  { value: 'in_progress', label: 'In Progress', color: '#A855F7' },
  { value: 'resolved', label: 'Resolved', color: '#22C55E' },
  { value: 'closed', label: 'Closed', color: '#6B7280' },
  { value: 'escalated', label: 'Escalated', color: '#EF4444' },
];

export const PRIORITY_LEVELS = [
  { value: 'critical', label: 'Critical', color: '#EF4444' },
  { value: 'high', label: 'High', color: '#F97316' },
  { value: 'medium', label: 'Medium', color: '#EAB308' },
  { value: 'low', label: 'Low', color: '#22C55E' },
];

export const THREAT_LEVELS = [
  { value: 'critical', label: 'Critical', color: '#EF4444' },
  { value: 'high', label: 'High', color: '#F97316' },
  { value: 'medium', label: 'Medium', color: '#EAB308' },
  { value: 'low', label: 'Low', color: '#22C55E' },
];

export const USER_ROLES = [
  { value: 'citizen', label: 'Citizen' },
  { value: 'officer', label: 'County Officer' },
  { value: 'analyst', label: 'Data Analyst' },
  { value: 'security', label: 'Security Personnel' },
  { value: 'admin', label: 'Administrator' },
  { value: 'super_admin', label: 'Super Admin' },
];

export const ALERT_TYPES = [
  { value: 'security_threat', label: 'Security Threat' },
  { value: 'natural_disaster', label: 'Natural Disaster' },
  { value: 'public_health', label: 'Public Health' },
  { value: 'infrastructure_failure', label: 'Infrastructure Failure' },
  { value: 'civil_unrest', label: 'Civil Unrest' },
  { value: 'terrorism', label: 'Terrorism' },
  { value: 'environmental', label: 'Environmental' },
  { value: 'other', label: 'Other' },
];

export const KENYA_FLAG_COLORS = {
  black: '#000000',
  red: '#BB0000',
  green: '#006600',
  white: '#FFFFFF',
};

export const STATUS_BADGE_MAP = {
  pending: 'badge-pending',
  investigating: 'badge-investigating',
  in_progress: 'badge-in-progress',
  resolved: 'badge-resolved',
  closed: 'badge-closed',
  escalated: 'badge-escalated',
};

export const THREAT_BADGE_MAP = {
  critical: 'threat-critical',
  high: 'threat-high',
  medium: 'threat-medium',
  low: 'threat-low',
};
