import { useDepartments } from '../../hooks/useApi';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { Building2, CheckCircle, Clock, FileText, Award, TrendingUp } from 'lucide-react';

export default function DepartmentScores() {
  const { data: res, isLoading } = useDepartments();
  const departments = res?.data || [];

  const getScoreColor = (s) => s >= 80 ? 'text-green-400' : s >= 60 ? 'text-yellow-400' : s >= 40 ? 'text-orange-400' : 'text-red-400';
  const getScoreBg = (s) => s >= 80 ? 'bg-green-500' : s >= 60 ? 'bg-yellow-500' : s >= 40 ? 'bg-orange-500' : 'bg-red-500';

  if (isLoading) {
    return <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(i =>
      <div key={i} className="glass-card rounded-xl h-56 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Building2 size={28} className="text-primary-400" /> Department Performance
        </h1>
        <p className="text-gray-400 text-sm mt-1">Scores based on report handling, resolution time, and citizen satisfaction</p>
      </div>

      {/* Top 3 */}
      {departments.length >= 3 && (
        <div className="grid md:grid-cols-3 gap-4">
          {departments.slice(0, 3).map((dept, i) => (
            <Card key={dept.id} className={`p-5 border-l-4 ${
              i === 0 ? 'border-l-accent-500' : i === 1 ? 'border-l-gray-400' : 'border-l-orange-600'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  i === 0 ? 'bg-accent-500/20 text-accent-400' : i === 1 ? 'bg-gray-500/20 text-gray-300' : 'bg-orange-500/20 text-orange-400'
                }`}>{i + 1}</div>
                <div>
                  <h3 className="text-white font-semibold text-sm">{dept.name}</h3>
                  <p className="text-xs text-gray-500">{dept.description || 'Government Department'}</p>
                </div>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold"><span className={getScoreColor(dept.score || 0)}>{dept.score || 0}</span><span className="text-gray-600 text-sm">/100</span></p>
                </div>
                <Award size={24} className={i === 0 ? 'text-accent-400' : 'text-gray-600'} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* All departments */}
      {departments.length === 0 ? (
        <EmptyState icon={Building2} title="No departments" description="No department data available." />
      ) : (
        <Card>
          <CardHeader><CardTitle>All Departments</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-dark-600">
                  <th className="px-6 py-3 font-medium">#</th>
                  <th className="px-6 py-3 font-medium">Department</th>
                  <th className="px-6 py-3 font-medium">Reports</th>
                  <th className="px-6 py-3 font-medium">Resolved</th>
                  <th className="px-6 py-3 font-medium">Avg Time</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept, i) => (
                  <tr key={dept.id} className="border-b border-dark-700/50 hover:bg-dark-700/30">
                    <td className="px-6 py-3 text-gray-500">{i + 1}</td>
                    <td className="px-6 py-3">
                      <p className="text-white font-medium">{dept.name}</p>
                      <p className="text-xs text-gray-500">{dept.contact_email || ''}</p>
                    </td>
                    <td className="px-6 py-3 text-gray-400">{dept.total_reports || 0}</td>
                    <td className="px-6 py-3 text-gray-400">{dept.resolved || 0}</td>
                    <td className="px-6 py-3 text-gray-400">{dept.avg_resolution_hours ? `${dept.avg_resolution_hours}h` : '—'}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-dark-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${getScoreBg(dept.score || 0)}`}
                            style={{ width: `${dept.score || 0}%` }} />
                        </div>
                        <span className={`font-semibold ${getScoreColor(dept.score || 0)}`}>{dept.score || 0}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
