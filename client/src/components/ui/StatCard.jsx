import { cn } from '../../lib/utils';

export default function StatCard({ title, value, subtitle, icon: Icon, trend, trendUp, className }) {
  return (
    <div className={cn('stat-card', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
            <Icon size={20} className="text-primary-400" />
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <div className="flex items-center gap-2">
        {trend && (
          <span className={cn('text-xs font-medium', trendUp ? 'text-green-400' : 'text-red-400')}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
        )}
        {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
      </div>
    </div>
  );
}
