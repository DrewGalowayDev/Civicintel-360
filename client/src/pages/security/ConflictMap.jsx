import { useConflictMap, usePublicAlerts } from '../../hooks/useApi';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { ThreatBadge } from '../../components/ui/Badge';
import { formatRelativeTime } from '../../lib/utils';
import { MapPin, AlertTriangle, Shield, Crosshair } from 'lucide-react';

export default function ConflictMap() {
  const { data: conflictsRes } = useConflictMap();
  const { data: alertsRes } = usePublicAlerts({ limit: 20 });

  const conflicts = conflictsRes?.data || [];
  const alerts = alertsRes?.data || [];

  const threatColors = {
    critical: 'border-red-500 bg-red-500/10',
    high: 'border-orange-500 bg-orange-500/10',
    medium: 'border-yellow-500 bg-yellow-500/10',
    low: 'border-green-500 bg-green-500/10',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Crosshair size={28} className="text-secondary-400" /> Conflict & Hotspot Map
        </h1>
        <p className="text-gray-400 text-sm mt-1">Geographic threat visualization across Kenya</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Map placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Threat Map</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            <div id="conflict-map-container" className="h-[500px] bg-dark-700 rounded-xl flex items-center justify-center relative overflow-hidden">
              {/* Kenya silhouette placeholder - Leaflet map will mount here */}
              <div className="text-center">
                <MapPin size={48} className="mx-auto text-primary-500/30 mb-3" />
                <p className="text-gray-500 text-sm">Interactive map loads here</p>
                <p className="text-xs text-gray-600 mt-1">{conflicts.length} conflict zones detected</p>
              </div>

              {/* Overlays showing conflict zones */}
              {conflicts.slice(0, 10).map((zone, i) => (
                <div key={i} className={`absolute w-4 h-4 rounded-full border-2 animate-pulse ${threatColors[zone.threat_level] || threatColors.medium}`}
                  style={{
                    left: `${20 + (i * 7) % 60}%`,
                    top: `${15 + (i * 11) % 70}%`,
                  }}
                  title={zone.name || zone.county_name}
                />
              ))}
            </div>
          </div>
        </Card>

        {/* Alerts sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Conflict Zones</CardTitle></CardHeader>
            <div className="px-6 pb-6 space-y-3 max-h-[300px] overflow-y-auto">
              {conflicts.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No active conflict zones</p>
              ) : (
                conflicts.map((zone, i) => (
                  <div key={i} className={`p-3 rounded-xl border-l-2 ${threatColors[zone.threat_level] || ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <ThreatBadge level={zone.threat_level} />
                      <span className="text-xs text-gray-500">{zone.alert_count || 0} alerts</span>
                    </div>
                    <p className="text-sm text-white font-medium">{zone.county_name || zone.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {zone.latitude && zone.longitude ? `${Number(zone.latitude).toFixed(4)}, ${Number(zone.longitude).toFixed(4)}` : 'Coordinates N/A'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Latest Alerts</CardTitle></CardHeader>
            <div className="px-6 pb-6 space-y-3 max-h-[300px] overflow-y-auto">
              {alerts.slice(0, 8).map(alert => (
                <div key={alert.id} className="p-3 bg-dark-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <ThreatBadge level={alert.threat_level} />
                    <span className="text-xs text-gray-500">{formatRelativeTime(alert.created_at)}</span>
                  </div>
                  <p className="text-sm text-white truncate">{alert.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                    <MapPin size={10} /> {alert.county_name || 'National'}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
