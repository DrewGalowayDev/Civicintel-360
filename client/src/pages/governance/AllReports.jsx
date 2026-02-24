import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReports } from '../../hooks/useApi';
import { REPORT_CATEGORIES, REPORT_STATUS, PRIORITY_LEVELS } from '../../lib/constants';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatRelativeTime } from '../../lib/utils';
import { FileText, Search, MapPin, ThumbsUp, Eye, Filter } from 'lucide-react';

export default function AllReports() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { data: res, isLoading } = useReports({ page, limit: 15, status, category, priority, search });
  const reports = res?.data || [];
  const pagination = res?.pagination || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">All Reports</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total || 0} reports across all counties</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-700 text-gray-400 hover:text-white text-sm transition-colors">
          <Filter size={16} /> Filters
        </button>
      </div>

      {/* Search + Filters */}
      <Card className="p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" placeholder="Search reports..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input w-full pl-9 text-sm" />
        </div>
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-dark-600">
            <Select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
              options={[{ value: '', label: 'All Statuses' }, ...REPORT_STATUS.map(s => ({ value: s.value, label: s.label }))]} />
            <Select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
              options={[{ value: '', label: 'All Categories' }, ...REPORT_CATEGORIES.map(c => ({ value: c.value, label: c.label }))]} />
            <Select value={priority} onChange={e => { setPriority(e.target.value); setPage(1); }}
              options={[{ value: '', label: 'All Priorities' }, ...PRIORITY_LEVELS.map(p => ({ value: p.value, label: p.label }))]} />
          </div>
        )}
      </Card>

      {/* Reports */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="glass-card rounded-xl h-20 animate-pulse" />)}</div>
      ) : reports.length === 0 ? (
        <EmptyState icon={FileText} title="No reports found" description="Try adjusting your filters." />
      ) : (
        <div className="space-y-3">
          {reports.map(report => (
            <Link key={report.id} to={`/reports/${report.id}`}>
              <Card className="p-4 hover:border-primary-500/30 transition-all cursor-pointer mb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <StatusBadge status={report.status} />
                      <span className="text-xs text-gray-500 font-mono">{report.reference_code}</span>
                      <span className="px-2 py-0.5 text-xs rounded-full bg-dark-600 text-gray-400 capitalize">{report.category?.replace('_', ' ')}</span>
                    </div>
                    <h3 className="text-white font-medium truncate">{report.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><MapPin size={12} />{report.county_name}</span>
                      <span>{formatRelativeTime(report.created_at)}</span>
                      <span className="flex items-center gap-1"><ThumbsUp size={12} />{report.upvotes || 0}</span>
                      <span className="flex items-center gap-1"><Eye size={12} />{report.views || 0}</span>
                    </div>
                  </div>
                  {report.ai_risk_score != null && (
                    <div className={`text-xs font-bold px-2 py-1 rounded-lg ${
                      report.ai_risk_score > 75 ? 'bg-red-500/20 text-red-400' :
                      report.ai_risk_score > 50 ? 'bg-orange-500/20 text-orange-400' :
                      report.ai_risk_score > 25 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>Risk: {report.ai_risk_score}</div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
