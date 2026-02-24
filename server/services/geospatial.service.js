/**
 * Geospatial Service — location processing, Haversine distance, reverse geocoding
 */

const { query } = require('../config/database');
const logger = require('../utils/logger');

const KENYA_BOUNDS = {
  north: 5.02,
  south: -4.72,
  east: 41.91,
  west: 33.91,
};

const GeospatialService = {
  /**
   * Check if coordinates are within Kenya
   */
  isInKenya(lat, lng) {
    return lat >= KENYA_BOUNDS.south && lat <= KENYA_BOUNDS.north &&
           lng >= KENYA_BOUNDS.west && lng <= KENYA_BOUNDS.east;
  },

  /**
   * Calculate Haversine distance in km
   */
  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  /**
   * Find the nearest county to given coordinates
   */
  async findNearestCounty(lat, lng) {
    const counties = await query('SELECT id, name, latitude, longitude FROM counties');
    let nearest = null;
    let minDist = Infinity;

    for (const county of counties) {
      if (!county.latitude || !county.longitude) continue;
      const dist = this.haversineDistance(lat, lng, county.latitude, county.longitude);
      if (dist < minDist) {
        minDist = dist;
        nearest = { ...county, distance_km: Math.round(dist * 10) / 10 };
      }
    }
    return nearest;
  },

  /**
   * Get reports near a coordinate
   */
  async getNearbyReports(lat, lng, radiusKm = 10, limit = 50) {
    const rows = await query(
      `SELECT r.*, c.name AS county_name,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(gps_lat)) *
          COS(RADIANS(gps_lng) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(gps_lat))
        )) AS distance_km
      FROM reports r
      LEFT JOIN counties c ON r.county_id = c.id
      WHERE gps_lat IS NOT NULL AND gps_lng IS NOT NULL
      HAVING distance_km <= ?
      ORDER BY distance_km ASC
      LIMIT ?`,
      [lat, lng, lat, radiusKm, limit]
    );
    return rows;
  },

  /**
   * Get security alerts near a coordinate
   */
  async getNearbyAlerts(lat, lng, radiusKm = 25) {
    const rows = await query(
      `SELECT sa.*, c.name AS county_name,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(gps_lat)) *
          COS(RADIANS(gps_lng) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(gps_lat))
        )) AS distance_km
      FROM security_alerts sa
      LEFT JOIN counties c ON sa.county_id = c.id
      WHERE sa.gps_lat IS NOT NULL AND sa.gps_lng IS NOT NULL
        AND sa.status IN ('active', 'monitoring')
      HAVING distance_km <= ?
      ORDER BY FIELD(sa.threat_level, 'critical','high','medium','low'), distance_km ASC`,
      [lat, lng, lat, radiusKm]
    );
    return rows;
  },

  /**
   * Get report density map grouped by county
   */
  async getCountyDensityMap() {
    return query(
      `SELECT c.id, c.name, c.latitude, c.longitude, c.population,
        COUNT(r.id) AS report_count,
        SUM(CASE WHEN r.status IN ('pending','investigating') THEN 1 ELSE 0 END) AS open_count,
        SUM(CASE WHEN r.priority IN ('critical','high') THEN 1 ELSE 0 END) AS critical_count
      FROM counties c
      LEFT JOIN reports r ON r.county_id = c.id
      GROUP BY c.id
      ORDER BY report_count DESC`
    );
  },

  /**
   * Get geospatial clusters for map visualization
   */
  async getReportClusters(countyId = null, category = null) {
    let sql = `SELECT gps_lat, gps_lng, category, priority, status, title, id
               FROM reports WHERE gps_lat IS NOT NULL AND gps_lng IS NOT NULL`;
    const params = [];
    if (countyId) { sql += ' AND county_id = ?'; params.push(countyId); }
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY created_at DESC LIMIT 500';
    return query(sql, params);
  },

  /**
   * Get conflict/alert zones for security map
   */
  async getConflictZones() {
    return query(
      `SELECT sa.id, sa.title, sa.alert_type, sa.threat_level, sa.status,
        sa.gps_lat, sa.gps_lng, sa.affected_radius_km, c.name AS county_name
      FROM security_alerts sa
      LEFT JOIN counties c ON sa.county_id = c.id
      WHERE sa.status IN ('active','monitoring')
        AND sa.gps_lat IS NOT NULL
      ORDER BY FIELD(sa.threat_level, 'critical','high','medium','low')`
    );
  },
};

module.exports = GeospatialService;
