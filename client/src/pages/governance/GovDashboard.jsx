import { useDashboard, useMonthlyTrends, useCategoryBreakdown, useDepartmentRanking } from '../../hooks/useApi';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { formatNumber, formatCurrency } from '../../lib/utils';
import { BarChart3, FileText, AlertTriangle, Users, TrendingUp, Building2, ShieldCheck, DollarSign } from 'lucide-react';

export default function GovDashboard() {
  const { data: dashRes } = useDashboard();
  const { data: trendsRes } = useMonthlyTrends();
  const { data: catRes } = useCategoryBreakdown();
  const { data: deptRes } = useDepartmentRanking();

  const dash = dashRes?.data || {};
  const trends = trendsRes?.data || [];
  const categories = catRes?.data || [];
  const departments = (deptRes?.data || []).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Governance Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">National civic intelligence overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Reports" value={formatNumber(dash.total_reports || 0)} icon={FileText} subtitle="All time" />
        <StatCard title="Active Alerts" value={formatNumber(dash.active_alerts || 0)} icon={AlertTriangle} subtitle="Current" />
        <StatCard title="Resolution Rate" value={`${dash.resolution_rate || 0}%`} icon={ShieldCheck} subtitle="Overall" />
        <StatCard title="Active Citizens" value={formatNumber(dash.active_users || 0)} icon={Users} subtitle="Platform users" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp size={18} /> Monthly Trends</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {trends.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">No trend data available</p>
            ) : (
              <div className="space-y-2">
                {trends.slice(-6).map((m, i) => {
                  const maxVal = Math.max(...trends.map(t => t.count || 0), 1);
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 w-20 shrink-0">{m.month}</span>
                      <div className="flex-1 h-6 bg-dark-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full transition-all"
                          style={{ width: `${((m.count || 0) / maxVal) * 100}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-12 text-right">{m.count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 size={18} /> Reports by Category</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {categories.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">No category data</p>
            ) : (
              <div className="space-y-3">
                {categories.slice(0, 8).map((cat, i) => {
                  const maxVal = Math.max(...categories.map(c => c.count || 0), 1);
                  const colors = ['bg-primary-500', 'bg-secondary-500', 'bg-accent-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-teal-500'];
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400 capitalize">{cat.category?.replace('_', ' ')}</span>
                        <span className="text-gray-500">{cat.count}</span>
                      </div>
                      <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${colors[i % colors.length]}`}
                          style={{ width: `${((cat.count || 0) / maxVal) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Department Ranking */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Building2 size={18} /> Department Performance</CardTitle></CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-dark-600">
                <th className="px-6 py-3 font-medium">Department</th>
                <th className="px-6 py-3 font-medium">Reports</th>
                <th className="px-6 py-3 font-medium">Resolved</th>
                <th className="px-6 py-3 font-medium">Avg Hours</th>
                <th className="px-6 py-3 font-medium">Score</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept, i) => (
                <tr key={i} className="border-b border-dark-700/50 hover:bg-dark-700/30">
                  <td className="px-6 py-3 text-white font-medium">{dept.name}</td>
                  <td className="px-6 py-3 text-gray-400">{dept.total_reports || 0}</td>
                  <td className="px-6 py-3 text-gray-400">{dept.resolved || 0}</td>
                  <td className="px-6 py-3 text-gray-400">{dept.avg_resolution_hours || '—'}</td>
                  <td className="px-6 py-3">
                    <span className={`font-semibold ${
                      (dept.score || 0) >= 80 ? 'text-green-400' : (dept.score || 0) >= 50 ? 'text-yellow-400' : 'text-red-400'
                    }`}>{dept.score || 0}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
