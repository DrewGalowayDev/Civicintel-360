import { useState } from 'react';
import { usePublicAlerts } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { ThreatBadge } from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { formatRelativeTime } from '../../lib/utils';
import { THREAT_LEVELS } from '../../lib/constants';
import { AlertTriangle, MapPin, Clock, Shield } from 'lucide-react';

export default function PublicAlerts() {
  const [page, setPage] = useState(1);
  const [threat, setThreat] = useState('');
  const { data: res, isLoading } = usePublicAlerts({ page, limit: 12, threat_level: threat });

  const alerts = res?.data || [];
  const pagination = res?.pagination || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield size={28} className="text-primary-400" /> Public Safety Alerts
        </h1>
        <p className="text-gray-400 text-sm mt-1">Stay informed about security situations across Kenya</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => { setThreat(''); setPage(1); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            !threat ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white'
          }`}>All Levels</button>
        {THREAT_LEVELS.map(t => (
          <button key={t.value} onClick={() => { setThreat(t.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              threat === t.value ? 'bg-primary-500/20 text-primary-400' : 'text-gray-400 hover:text-white'
            }`}>{t.label}</button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="glass-card rounded-xl h-48 animate-pulse" />)}
        </div>
      ) : alerts.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No alerts" description="No public alerts at this time." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map(alert => (
            <Card key={alert.id} className="p-5 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <ThreatBadge level={alert.threat_level} />
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock size={12} /> {formatRelativeTime(alert.created_at)}
                </span>
              </div>
              <h3 className="text-white font-semibold mb-2 line-clamp-2">{alert.title}</h3>
              <p className="text-sm text-gray-400 line-clamp-3 flex-1">{alert.description}</p>
              <div className="mt-4 pt-3 border-t border-dark-600">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {alert.county_name || 'National'}</span>
                  <span className="capitalize">{alert.alert_type?.replace('_', ' ')}</span>
                </div>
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
