import { cn } from '../../lib/utils';
import { STATUS_BADGE_MAP, THREAT_BADGE_MAP } from '../../lib/constants';

export function StatusBadge({ status }) {
  const cls = STATUS_BADGE_MAP[status] || 'badge bg-gray-500/20 text-gray-400';
  return <span className={cn('badge', cls)}>{status?.replace('_', ' ')}</span>;
}

export function ThreatBadge({ level }) {
  const cls = THREAT_BADGE_MAP[level] || 'badge bg-gray-500/20 text-gray-400';
  return <span className={cn('badge', cls)}>{level}</span>;
}

export function Badge({ children, variant = 'default', className }) {
  const variants = {
    default: 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
    primary: 'bg-primary-500/20 text-primary-400 border border-primary-500/30',
    accent: 'bg-accent-500/20 text-accent-400 border border-accent-500/30',
    danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
    success: 'bg-green-500/20 text-green-400 border border-green-500/30',
  };
  return <span className={cn('badge', variants[variant], className)}>{children}</span>;
}
