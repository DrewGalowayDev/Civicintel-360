import { useState } from 'react';
import { useRiskIndices } from '../../hooks/useApi';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import RiskGauge from '../../components/ui/RiskGauge';
import Input from '../../components/ui/Input';
import { getRiskColor, getRiskLabel, formatNumber } from '../../lib/utils';
import { Shield, Search, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

export default function RiskIndex() {
  const [search, setSearch] = useState('');
  const { data: res, isLoading } = useRiskIndices();
  const counties = (res?.data || [])
    .filter(c => !search || c.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.risk_index || 0) - (a.risk_index || 0));

  const getTrend = (c) => {
    if (!c.previous_risk) return null;
    const diff = (c.risk_index || 0) - c.previous_risk;
    if (diff > 2) return { icon: TrendingUp, color: 'text-red-400', label: `+${diff.toFixed(1)}` };
    if (diff < -2) return { icon: TrendingDown, color: 'text-green-400', label: diff.toFixed(1) };
    return { icon: Minus, color: 'text-gray-500', label: '0.0' };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield size={28} className="text-primary-400" /> Governance Risk Index
        </h1>
        <p className="text-gray-400 text-sm mt-1">AI-computed risk assessment for all 47 counties</p>
      </div>

      {/* Legend */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-6 text-xs">
          <span className="text-gray-500">Risk Levels:</span>
          {[
            { label: 'Low (0–25)', color: 'bg-green-500' },
            { label: 'Moderate (26–50)', color: 'bg-yellow-500' },
            { label: 'High (51–75)', color: 'bg-orange-500' },
            { label: 'Critical (76–100)', color: 'bg-red-500' },
          ].map(l => (
            <span key={l.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />{l.label}
            </span>
          ))}
        </div>
      </Card>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input type="text" placeholder="Search counties..." value={search} onChange={e => setSearch(e.target.value)}
          className="input w-full pl-9 text-sm" />
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array(12).fill(0).map((_, i) => <div key={i} className="glass-card rounded-xl h-56 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {counties.map(county => {
            const trend = getTrend(county);
            return (
              <Card key={county.id} className="p-5 hover:border-primary-500/30 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-white font-semibold text-sm">{county.name}</h3>
                    <p className="text-xs text-gray-500">{county.governor || 'Governor N/A'}</p>
                  </div>
                  {trend && (
                    <span className={`flex items-center gap-0.5 text-xs ${trend.color}`}>
                      <trend.icon size={12} /> {trend.label}
                    </span>
                  )}
                </div>

                <div className="flex justify-center my-3">
                  <RiskGauge value={county.risk_index || 0} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs mt-3">
                  {[
                    ['Civic', county.civic_issues],
                    ['Service', county.service_delivery],
                    ['Finance', county.financial_health],
                    ['Security', county.security],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between p-1.5 bg-dark-700/50 rounded-lg">
                      <span className="text-gray-500">{label}</span>
                      <span className={getRiskColor(val || 0)}>{val || 0}</span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
