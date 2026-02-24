import { useSystemStats, useDashboard, useAuditLogs } from '../../hooks/useApi';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { formatNumber, formatRelativeTime } from '../../lib/utils';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, AlertTriangle, Database, Activity, Server, HardDrive,
  ArrowRight, Shield, Settings, ClipboardList
} from 'lucide-react';

export default function AdminDashboard() {
  const { data: statsRes } = useSystemStats();
  const { data: dashRes } = useDashboard();
  const { data: auditRes } = useAuditLogs({ limit: 8 });

  const stats = statsRes?.data || {};
  const dash = dashRes?.data || {};
  const logs = auditRes?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <LayoutDashboard size={28} className="text-primary-400" /> Admin Dashboard
        </h1>
        <p className="text-gray-400 text-sm mt-1">System overview and administration</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={formatNumber(stats.total_users || dash.active_users || 0)} icon={Users} />
        <StatCard title="Total Reports" value={formatNumber(stats.total_reports || dash.total_reports || 0)} icon={FileText} />
        <StatCard title="Active Alerts" value={formatNumber(stats.active_alerts || dash.active_alerts || 0)} icon={AlertTriangle} />
        <StatCard title="System Health" value={stats.health || 'Healthy'} icon={Activity} subtitle="All services running" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
          <div className="px-6 pb-6 space-y-2">
            {[
              { label: 'Manage Users', icon: Users, path: '/admin/users', color: 'text-blue-400' },
              { label: 'System Settings', icon: Settings, path: '/admin/settings', color: 'text-primary-400' },
              { label: 'Audit Logs', icon: ClipboardList, path: '/admin/audit', color: 'text-accent-400' },
              { label: 'Security Center', icon: Shield, path: '/security', color: 'text-secondary-400' },
            ].map(action => (
              <Link key={action.path} to={action.path}
                className="flex items-center justify-between p-3 bg-dark-700/50 rounded-xl hover:bg-dark-700 transition-colors">
                <div className="flex items-center gap-3">
                  <action.icon size={18} className={action.color} />
                  <span className="text-sm text-gray-300">{action.label}</span>
                </div>
                <ArrowRight size={14} className="text-gray-600" />
              </Link>
            ))}
          </div>
        </Card>

        {/* Recent Audit Logs */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <Link to="/admin/audit" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
          </CardHeader>
          <div className="px-6 pb-6 space-y-3">
            {logs.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No recent activity</p>
            ) : (
              logs.map(log => (
                <div key={log.id} className="flex items-start gap-3 p-3 bg-dark-700/50 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center shrink-0">
                    <Activity size={14} className="text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">
                      <span className="font-medium">{log.user_name || 'System'}</span>
                      <span className="text-gray-400"> {log.action}</span>
                      {log.entity_type && <span className="text-gray-500"> on {log.entity_type}</span>}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{formatRelativeTime(log.created_at)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* System info */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Server size={18} /> System Information</CardTitle></CardHeader>
        <div className="px-6 pb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Database', value: stats.db_status || 'Connected', icon: Database },
            { label: 'Storage Used', value: stats.storage || 'N/A', icon: HardDrive },
            { label: 'API Version', value: 'v1.0.0', icon: Server },
            { label: 'Uptime', value: stats.uptime || '99.9%', icon: Activity },
          ].map(item => (
            <div key={item.label} className="p-4 bg-dark-700/50 rounded-xl text-center">
              <item.icon size={20} className="mx-auto text-gray-500 mb-2" />
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="text-sm text-white font-medium mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
