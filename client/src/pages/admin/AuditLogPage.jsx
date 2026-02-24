import { useState } from 'react';
import { useAuditLogs } from '../../hooks/useApi';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate, formatRelativeTime } from '../../lib/utils';
import { ClipboardList, Search, Activity, User, Clock, FileText } from 'lucide-react';

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');

  const { data: res, isLoading } = useAuditLogs({ page, limit: 20, action, search });
  const logs = res?.data || [];
  const pagination = res?.pagination || {};

  const actionColors = {
    CREATE: 'bg-green-500/20 text-green-400',
    UPDATE: 'bg-blue-500/20 text-blue-400',
    DELETE: 'bg-red-500/20 text-red-400',
    LOGIN: 'bg-primary-500/20 text-primary-400',
    LOGOUT: 'bg-gray-500/20 text-gray-400',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ClipboardList size={28} className="text-accent-400" /> Audit Logs
        </h1>
        <p className="text-gray-400 text-sm mt-1">Complete system activity trail</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" placeholder="Search logs..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input w-full pl-9 text-sm" />
          </div>
          <Select value={action} onChange={e => { setAction(e.target.value); setPage(1); }}
            options={[
              { value: '', label: 'All Actions' },
              { value: 'CREATE', label: 'Create' },
              { value: 'UPDATE', label: 'Update' },
              { value: 'DELETE', label: 'Delete' },
              { value: 'LOGIN', label: 'Login' },
              { value: 'STATUS_CHANGE', label: 'Status Change' },
            ]} />
        </div>
      </Card>

      {/* Logs */}
      {isLoading ? (
        <div className="space-y-2">{Array(8).fill(0).map((_, i) => <div key={i} className="glass-card rounded-xl h-16 animate-pulse" />)}</div>
      ) : logs.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No logs found" description="No audit logs match the current filters." />
      ) : (
        <Card>
          <div className="divide-y divide-dark-700/50">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-dark-700/20 transition-colors">
                <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Activity size={14} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      actionColors[log.action] || 'bg-dark-600 text-gray-400'
                    }`}>{log.action}</span>
                    {log.entity_type && (
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <FileText size={10} /> {log.entity_type}
                        {log.entity_id && <span className="font-mono">#{log.entity_id}</span>}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white">
                    <span className="font-medium">{log.user_name || 'System'}</span>
                    <span className="text-gray-400"> performed </span>
                    <span className="text-gray-300">{log.action?.toLowerCase()}</span>
                    {log.entity_type && <span className="text-gray-400"> on {log.entity_type}</span>}
                  </p>
                  {log.details && (
                    <p className="text-xs text-gray-600 mt-1 truncate">{typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-gray-500">{formatRelativeTime(log.created_at)}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{log.ip_address || ''}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
