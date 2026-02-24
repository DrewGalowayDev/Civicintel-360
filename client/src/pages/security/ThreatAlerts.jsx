import { useState } from 'react';
import { useAlerts } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { ThreatBadge } from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatRelativeTime, formatDate } from '../../lib/utils';
import { THREAT_LEVELS } from '../../lib/constants';
import { AlertTriangle, MapPin, Search, Clock, User, ShieldAlert } from 'lucide-react';

export default function ThreatAlerts() {
  const [page, setPage] = useState(1);
  const [threatLevel, setThreatLevel] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const { data: res, isLoading } = useAlerts({ page, limit: 12, threat_level: threatLevel, status, search });
  const alerts = res?.data || [];
  const pagination = res?.pagination || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldAlert size={28} className="text-secondary-400" /> Threat Alerts Management
        </h1>
        <p className="text-gray-400 text-sm mt-1">Monitor and manage security alerts</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" placeholder="Search alerts..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input w-full pl-9 text-sm" />
          </div>
          <Select value={threatLevel} onChange={e => { setThreatLevel(e.target.value); setPage(1); }}
            options={[{ value: '', label: 'All Threats' }, ...THREAT_LEVELS.map(t => ({ value: t.value, label: t.label }))]} />
          <Select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'monitoring', label: 'Monitoring' },
              { value: 'contained', label: 'Contained' },
              { value: 'resolved', label: 'Resolved' },
            ]} />
        </div>
      </Card>

      {/* Alerts Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">{[1,2,3,4].map(i =>
          <div key={i} className="glass-card rounded-xl h-48 animate-pulse" />)}</div>
      ) : alerts.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No alerts found" description="No alerts match the current filters." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {alerts.map(alert => (
            <Card key={alert.id} className={`p-5 border-l-4 ${
              alert.threat_level === 'critical' ? 'border-l-red-500' :
              alert.threat_level === 'high' ? 'border-l-orange-500' :
              alert.threat_level === 'medium' ? 'border-l-yellow-500' : 'border-l-green-500'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <ThreatBadge level={alert.threat_level} />
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  alert.status === 'active' ? 'bg-red-500/20 text-red-400' :
                  alert.status === 'monitoring' ? 'bg-blue-500/20 text-blue-400' :
                  alert.status === 'contained' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }`}>{alert.status}</span>
              </div>

              <h3 className="text-white font-semibold mb-2">{alert.title}</h3>
              <p className="text-sm text-gray-400 line-clamp-2 mb-3">{alert.description}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-3 border-t border-dark-600">
                <span className="flex items-center gap-1"><MapPin size={12} /> {alert.county_name || 'National'}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {formatRelativeTime(alert.created_at)}</span>
                {alert.reported_by_name && (
                  <span className="flex items-center gap-1"><User size={12} /> {alert.reported_by_name}</span>
                )}
                <span className="capitalize">{alert.alert_type?.replace('_', ' ')}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
