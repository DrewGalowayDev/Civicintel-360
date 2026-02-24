import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMyReports } from '../../hooks/useApi';
import { REPORT_STATUS } from '../../lib/constants';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatRelativeTime } from '../../lib/utils';
import { FileText, Search, PlusCircle, Eye, ThumbsUp, MapPin } from 'lucide-react';

export default function MyReports() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data: res, isLoading } = useMyReports({ page, limit: 10, status, search });
  const reports = res?.data || [];
  const pagination = res?.pagination || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Reports</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total || 0} reports submitted</p>
        </div>
        <Link to="/submit-report">
          <Button><PlusCircle size={18} /> New Report</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" placeholder="Search reports..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input w-full pl-9 text-sm" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => { setStatus(''); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                !status ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white'
              }`}>All</button>
            {REPORT_STATUS.map(s => (
              <button key={s.value} onClick={() => { setStatus(s.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  status === s.value ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white'
                }`}>{s.label}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* Reports List */}
      {isLoading ? (
        <div className="space-y-4">{[1,2,3].map(i => (
          <div key={i} className="glass-card rounded-xl p-4 animate-pulse h-24" />
        ))}</div>
      ) : reports.length === 0 ? (
        <EmptyState icon={FileText} title="No reports found"
          description={status || search ? 'Try adjusting your filters' : "You haven't submitted any reports yet."}>
          {!status && !search && (
            <Link to="/submit-report"><Button size="sm">Submit Your First Report</Button></Link>
          )}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {reports.map(report => (
            <Link key={report.id} to={`/reports/${report.id}`}>
              <Card className="p-4 hover:border-primary-500/30 transition-all cursor-pointer mb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={report.status} />
                      <span className="text-xs text-gray-500 font-mono">{report.reference_code}</span>
                    </div>
                    <h3 className="text-white font-medium truncate">{report.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-1 mt-1">{report.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><MapPin size={12} />{report.county_name}</span>
                      <span>{formatRelativeTime(report.created_at)}</span>
                      <span className="flex items-center gap-1"><ThumbsUp size={12} />{report.upvotes || 0}</span>
                      <span className="flex items-center gap-1"><Eye size={12} />{report.views || 0}</span>
                    </div>
                  </div>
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
