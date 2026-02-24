import { Link } from 'react-router-dom';
import { useDashboard, useMyReports, usePublicAlerts } from '../../hooks/useApi';
import { useAuthStore } from '../../stores/authStore';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { formatRelativeTime, formatNumber } from '../../lib/utils';
import {
  FileText, AlertTriangle, TrendingUp, PlusCircle, Eye, CheckCircle, Clock
} from 'lucide-react';

export default function CitizenDashboard() {
  const { user } = useAuthStore();
  const { data: dashRes } = useDashboard();
  const { data: myReportsRes } = useMyReports({ limit: 5 });
  const { data: alertsRes } = usePublicAlerts();

  const dash = dashRes?.data || {};
  const myReports = myReportsRes?.data || [];
  const alerts = (alertsRes?.data || []).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome, {user?.full_name?.split(' ')[0]}</h1>
          <p className="text-gray-400 text-sm mt-1">Your civic intelligence dashboard</p>
        </div>
        <Link to="/submit-report">
          <Button><PlusCircle size={18} /> Submit Report</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Reports" value={formatNumber(dash.total_reports || 0)} icon={FileText} subtitle="Platform-wide" />
        <StatCard title="Resolved" value={formatNumber(dash.resolved_reports || 0)} icon={CheckCircle} subtitle="Successfully handled" />
        <StatCard title="Active Alerts" value={formatNumber(dash.active_alerts || 0)} icon={AlertTriangle} subtitle="Requiring attention" />
        <StatCard title="Avg Resolution" value={`${dash.avg_resolution_hours || 0}h`} icon={Clock} subtitle="Response time" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* My Recent Reports */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My Recent Reports</CardTitle>
            <Link to="/my-reports" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
          </CardHeader>
          {myReports.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={40} className="mx-auto text-gray-600 mb-3" />
              <p className="text-gray-500 text-sm">You haven't submitted any reports yet.</p>
              <Link to="/submit-report">
                <Button variant="ghost" size="sm" className="mt-3">Submit Your First Report</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myReports.map((report) => (
                <Link key={report.id} to={`/reports/${report.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{report.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {report.county_name} &middot; {formatRelativeTime(report.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={report.status} />
                    <Eye size={16} className="text-gray-500" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Active Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Active Alerts</CardTitle>
            <Link to="/alerts" className="text-sm text-primary-400 hover:text-primary-300">View All</Link>
          </CardHeader>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No active alerts</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="p-3 rounded-xl bg-dark-700/50 border-l-2 border-secondary-500">
                  <p className="text-sm font-medium text-white">{alert.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{alert.county_name} &middot; {formatRelativeTime(alert.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
