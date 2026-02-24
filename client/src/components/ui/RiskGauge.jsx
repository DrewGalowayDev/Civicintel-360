import { cn } from '../../lib/utils';

export default function RiskGauge({ score, size = 'md', showLabel = true }) {
  const color = score >= 75 ? '#EF4444' : score >= 50 ? '#F97316' : score >= 25 ? '#EAB308' : '#22C55E';
  const label = score >= 75 ? 'Critical' : score >= 50 ? 'High' : score >= 25 ? 'Medium' : 'Low';
  const sizeMap = { sm: 80, md: 120, lg: 160 };
  const dim = sizeMap[size] || 120;
  const radius = dim * 0.38;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={dim} height={dim} className="-rotate-90">
        <circle cx={dim / 2} cy={dim / 2} r={radius} fill="none"
          stroke="rgba(255,255,255,0.05)" strokeWidth={dim * 0.08} />
        <circle cx={dim / 2} cy={dim / 2} r={radius} fill="none"
          stroke={color} strokeWidth={dim * 0.08}
          strokeDasharray={circumference} strokeDashoffset={circumference - progress}
          strokeLinecap="round" className="transition-all duration-1000 ease-out" />
        <text x={dim / 2} y={dim / 2} textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize={dim * 0.22} fontWeight="bold" className="rotate-90"
          transform={`rotate(90, ${dim / 2}, ${dim / 2})`}>
          {score}
        </text>
      </svg>
      {showLabel && (
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${color}20`, color }}>
          {label}
        </span>
      )}
    </div>
  );
}
