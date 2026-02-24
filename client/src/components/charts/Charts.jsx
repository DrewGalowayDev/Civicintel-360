import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

const COLORS = ['#006600', '#BB0000', '#FFD700', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4'];

const darkTooltipStyle = {
  backgroundColor: '#1a1f1c',
  border: '1px solid #2d332f',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '12px',
};

// ─── Trend Line Chart ───
export function TrendChart({ data = [], dataKey = 'count', xKey = 'month', label = 'Reports', color = '#006600', height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2d332f" />
        <XAxis dataKey={xKey} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={darkTooltipStyle} />
        <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#grad-${dataKey})`}
          strokeWidth={2} dot={false} name={label} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Category Pie Chart ───
export function CategoryPieChart({ data = [], height = 300 }) {
  const formatted = data.map((d, i) => ({
    name: d.category?.replace('_', ' ') || d.name || `Item ${i}`,
    value: d.count || d.value || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={formatted} dataKey="value" nameKey="name" cx="50%" cy="50%"
          outerRadius={100} innerRadius={50} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}>
          {formatted.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={darkTooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ─── Risk Bar Chart ───
export function RiskBarChart({ data = [], height = 300,  nameKey = 'name', valueKey = 'risk_index' }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 80 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2d332f" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
        <YAxis type="category" dataKey={nameKey} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} width={75} />
        <Tooltip contentStyle={darkTooltipStyle} />
        <Bar dataKey={valueKey} radius={[0, 6, 6, 0]} name="Risk Index">
          {data.map((d, i) => {
            const v = d[valueKey] || 0;
            const color = v >= 75 ? '#ef4444' : v >= 50 ? '#f97316' : v >= 25 ? '#eab308' : '#22c55e';
            return <Cell key={i} fill={color} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Budget Chart ───
export function BudgetChart({ data = [], height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2d332f" />
        <XAxis dataKey="county_name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} angle={-45} textAnchor="end" height={60} />
        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickFormatter={v => `${(v / 1e6).toFixed(0)}M`} />
        <Tooltip contentStyle={darkTooltipStyle} formatter={(v) => `KES ${v.toLocaleString()}`} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
        <Bar dataKey="allocated_amount" fill="#006600" name="Allocated" radius={[4, 4, 0, 0]} />
        <Bar dataKey="spent_amount" fill="#FFD700" name="Spent" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Multi-line Resolution Chart ───
export function ResolutionChart({ data = [], height = 300 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2d332f" />
        <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
        <Tooltip contentStyle={darkTooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
        <Line type="monotone" dataKey="submitted" stroke="#006600" strokeWidth={2} dot={false} name="Submitted" />
        <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} dot={false} name="Resolved" />
        <Line type="monotone" dataKey="escalated" stroke="#BB0000" strokeWidth={2} dot={false} name="Escalated" />
      </LineChart>
    </ResponsiveContainer>
  );
}
