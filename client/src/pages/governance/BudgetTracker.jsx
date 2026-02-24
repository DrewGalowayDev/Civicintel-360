import { useState } from 'react';
import { useBudgetProjects, useBudgetOverview } from '../../hooks/useApi';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatCurrency, formatNumber } from '../../lib/utils';
import { DollarSign, TrendingUp, AlertTriangle, CheckCircle, Search, PieChart } from 'lucide-react';

export default function BudgetTracker() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data: overviewRes } = useBudgetOverview();
  const { data: projectsRes, isLoading } = useBudgetProjects({ page, limit: 10, status, search });

  const overview = overviewRes?.data || {};
  const projects = projectsRes?.data || [];
  const pagination = projectsRes?.pagination || {};

  const getUtilColor = (pct) => pct > 90 ? 'text-red-400' : pct > 70 ? 'text-yellow-400' : 'text-green-400';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <DollarSign size={28} className="text-accent-400" /> Budget Tracker
        </h1>
        <p className="text-gray-400 text-sm mt-1">Monitor public spending and project allocations</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Budget" value={formatCurrency(overview.total_allocation || 0)} icon={DollarSign} subtitle="All projects" />
        <StatCard title="Spent" value={formatCurrency(overview.total_spent || 0)} icon={TrendingUp} subtitle={`${overview.utilization || 0}% utilized`} />
        <StatCard title="Active Projects" value={formatNumber(overview.active_projects || 0)} icon={PieChart} />
        <StatCard title="Flagged" value={formatNumber(overview.flagged || 0)} icon={AlertTriangle} subtitle="Potential issues" />
      </div>

      {/* Utilization Bar */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Overall Budget Utilization</span>
          <span className={`text-sm font-semibold ${getUtilColor(overview.utilization || 0)}`}>{overview.utilization || 0}%</span>
        </div>
        <div className="h-3 bg-dark-700 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all ${
            (overview.utilization || 0) > 90 ? 'bg-red-500' : (overview.utilization || 0) > 70 ? 'bg-yellow-500' : 'bg-primary-500'
          }`} style={{ width: `${Math.min(overview.utilization || 0, 100)}%` }} />
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" placeholder="Search projects..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input w-full pl-9 text-sm" />
          </div>
          <Select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'planned', label: 'Planned' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
              { value: 'stalled', label: 'Stalled' },
              { value: 'cancelled', label: 'Cancelled' },
            ]} />
        </div>
      </Card>

      {/* Projects List */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="glass-card rounded-xl h-24 animate-pulse" />)}</div>
      ) : projects.length === 0 ? (
        <EmptyState icon={DollarSign} title="No projects found" description="No budget projects match your criteria." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-dark-600">
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">County</th>
                <th className="px-4 py-3 font-medium">Allocated</th>
                <th className="px-4 py-3 font-medium">Spent</th>
                <th className="px-4 py-3 font-medium">Progress</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(proj => {
                const pct = proj.allocated_amount > 0 ? Math.round((proj.spent_amount / proj.allocated_amount) * 100) : 0;
                return (
                  <tr key={proj.id} className="border-b border-dark-700/50 hover:bg-dark-700/30">
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{proj.project_name}</p>
                      <p className="text-xs text-gray-500 font-mono">{proj.project_code}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{proj.county_name}</td>
                    <td className="px-4 py-3 text-gray-400">{formatCurrency(proj.allocated_amount)}</td>
                    <td className="px-4 py-3 text-gray-400">{formatCurrency(proj.spent_amount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-yellow-500' : 'bg-primary-500'}`}
                            style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-8">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={proj.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
