import { useAlerts, useDashboard } from '../../hooks/useApi';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { ThreatBadge } from '../../components/ui/Badge';
import { formatRelativeTime, formatNumber } from '../../lib/utils';
import { Link } from 'react-router-dom';
import {
  Shield, AlertTriangle, MapPin, Eye, Radio, TrendingUp, Activity
} from 'lucide-react';

export default function SecurityDashboard() {
  const { data: dashRes } = useDashboard();
  const { data: alertsRes } = useAlerts({ limit: 8 });

  const dash = dashRes?.data || {};
  const alerts = alertsRes?.data || [];

  const threatCounts = alerts.reduce((acc, a) => {
    acc[a.threat_level] = (acc[a.threat_level] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield size={28} className="text-secondary-400" /> Security Command Center
        </h1>
        <p className="text-gray-400 text-sm mt-1">Real-time security monitoring and threat analysis</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Alerts" value={formatNumber(dash.active_alerts || 0)} icon={AlertTriangle} subtitle="Current threats" />
        <StatCard title="Critical" value={formatNumber(threatCounts.critical || 0)} icon={Radio} subtitle="Immediate action" />
        <StatCard title="High" value={formatNumber(threatCounts.high || 0)} icon={Activity} subtitle="Elevated risk" />
        <StatCard title="Monitoring" value={formatNumber((threatCounts.medium || 0) + (threatCounts.low || 0))} icon={Eye} subtitle="Under watch" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Alerts */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
            <Link to="/security/alerts" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
          </CardHeader>
          <div className="space-y-3 px-6 pb-6">
            {alerts.map(alert => (
              <div key={alert.id} className="flex items-start gap-3 p-3 bg-dark-700/50 rounded-xl">
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                  alert.threat_level === 'critical' ? 'bg-red-500 animate-pulse' :
                  alert.threat_level === 'high' ? 'bg-orange-500' :
                  alert.threat_level === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <ThreatBadge level={alert.threat_level} />
                    <span className="text-xs text-gray-500">{formatRelativeTime(alert.created_at)}</span>
                  </div>
                  <p className="text-sm text-white font-medium truncate">{alert.title}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin size={10} /> {alert.county_name || 'National'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Threat Distribution */}
        <Card>
          <CardHeader><CardTitle>Threat Distribution</CardTitle></CardHeader>
          <div className="px-6 pb-6 space-y-4">
            {[
              { level: 'critical', label: 'Critical', color: 'bg-red-500', textColor: 'text-red-400' },
              { level: 'high', label: 'High', color: 'bg-orange-500', textColor: 'text-orange-400' },
              { level: 'medium', label: 'Medium', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
              { level: 'low', label: 'Low', color: 'bg-green-500', textColor: 'text-green-400' },
            ].map(t => {
              const count = threatCounts[t.level] || 0;
              const total = alerts.length || 1;
              return (
                <div key={t.level}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">{t.label}</span>
                    <span className={t.textColor}>{count}</span>
                  </div>
                  <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${t.color}`}
                      style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick links */}
          <div className="px-6 pb-6 space-y-2">
            <Link to="/security/conflict-map"
              className="flex items-center gap-2 p-3 bg-dark-700/50 rounded-xl text-sm text-gray-400 hover:text-white transition-colors">
              <MapPin size={16} /> View Conflict Map
            </Link>
            <Link to="/security/alerts"
              className="flex items-center gap-2 p-3 bg-dark-700/50 rounded-xl text-sm text-gray-400 hover:text-white transition-colors">
              <AlertTriangle size={16} /> Manage Alerts
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
