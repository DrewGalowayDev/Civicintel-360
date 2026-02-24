import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCountyDetail, useCountyRisk } from '../../hooks/useApi';
import { useCounties } from '../../hooks/useApi';
import StatCard from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import RiskGauge from '../../components/ui/RiskGauge';
import { StatusBadge } from '../../components/ui/Badge';
import { formatNumber, formatRelativeTime, getRiskColor } from '../../lib/utils';
import {
  MapPin, FileText, CheckCircle, Clock, AlertTriangle, Users, TrendingUp, BarChart3
} from 'lucide-react';

export default function CountyAnalytics() {
  const { id } = useParams();
  const [selectedCounty, setSelectedCounty] = useState(id || '1');
  const { data: countiesRes } = useCounties();
  const { data: detailRes, isLoading } = useCountyDetail(selectedCounty);
  const { data: riskRes } = useCountyRisk(selectedCounty);

  const counties = countiesRes?.data || [];
  const detail = detailRes?.data || {};
  const risk = riskRes?.data || {};
  const recentReports = detail.recent_reports || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MapPin size={28} className="text-primary-400" /> County Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1">Detailed analysis for individual counties</p>
        </div>
        <div className="w-64">
          <Select value={selectedCounty} onChange={e => setSelectedCounty(e.target.value)}
            options={counties.map(c => ({ value: String(c.id), label: c.name }))} placeholder="Select county" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="glass-card rounded-xl h-28 animate-pulse" />)}</div>
      ) : (
        <>
          {/* County Header */}
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">{detail.name || 'County'}</h2>
                <p className="text-sm text-gray-400 mt-1">Governor: {detail.governor || 'N/A'}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Population: {formatNumber(detail.population || 0)} · Capital: {detail.capital || 'N/A'}
                </p>
              </div>
              <RiskGauge value={risk.risk_index || 0} size="sm" />
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Reports" value={formatNumber(detail.total_reports || 0)} icon={FileText} />
            <StatCard title="Resolved" value={formatNumber(detail.resolved || 0)} icon={CheckCircle} />
            <StatCard title="Pending" value={formatNumber(detail.pending || 0)} icon={Clock} />
            <StatCard title="Alerts" value={formatNumber(detail.active_alerts || 0)} icon={AlertTriangle} />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Risk breakdown */}
            <Card>
              <CardHeader><CardTitle>Risk Breakdown</CardTitle></CardHeader>
              <div className="px-6 pb-6 space-y-4">
                {[
                  { label: 'Civic Issues', key: 'civic_issues', icon: Users, max: 25 },
                  { label: 'Service Delivery', key: 'service_delivery', icon: CheckCircle, max: 25 },
                  { label: 'Financial Health', key: 'financial_health', icon: BarChart3, max: 25 },
                  { label: 'Security', key: 'security', icon: AlertTriangle, max: 25 },
                ].map(item => {
                  const val = risk[item.key] || 0;
                  return (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-400 flex items-center gap-1.5">
                          <item.icon size={14} /> {item.label}
                        </span>
                        <span className={getRiskColor(val * 4)}>{val}/{item.max}</span>
                      </div>
                      <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${
                          val / item.max > 0.75 ? 'bg-red-500' : val / item.max > 0.5 ? 'bg-orange-500' : val / item.max > 0.25 ? 'bg-yellow-500' : 'bg-green-500'
                        }`} style={{ width: `${(val / item.max) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Recent Reports */}
            <Card>
              <CardHeader><CardTitle>Recent Reports</CardTitle></CardHeader>
              <div className="px-6 pb-6 space-y-3">
                {recentReports.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No recent reports</p>
                ) : (
                  recentReports.slice(0, 6).map(report => (
                    <Link key={report.id} to={`/reports/${report.id}`}
                      className="flex items-center justify-between p-3 bg-dark-700/50 rounded-xl hover:bg-dark-700 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{report.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatRelativeTime(report.created_at)}</p>
                      </div>
                      <StatusBadge status={report.status} />
                    </Link>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
