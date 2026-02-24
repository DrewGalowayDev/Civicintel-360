import { useParams, Link } from 'react-router-dom';
import { useReport, useUpvoteReport } from '../../hooks/useApi';
import { useAuthStore } from '../../stores/authStore';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import RiskGauge from '../../components/ui/RiskGauge';
import { formatRelativeTime, formatDate, getRiskColor, getRiskLabel } from '../../lib/utils';
import { REPORT_CATEGORIES } from '../../lib/constants';
import {
  ArrowLeft, MapPin, ThumbsUp, Eye, Clock, User, Shield, AlertTriangle, FileText, CheckCircle, XCircle
} from 'lucide-react';

const timelineIcons = {
  submitted: FileText,
  acknowledged: CheckCircle,
  investigating: AlertTriangle,
  in_progress: Clock,
  resolved: CheckCircle,
  closed: XCircle,
};

export default function ReportDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const { data: res, isLoading } = useReport(id);
  const upvote = useUpvoteReport();

  const report = res?.data || {};
  const timeline = report.timeline || [];
  const category = REPORT_CATEGORIES.find(c => c.value === report.category);

  if (isLoading) {
    return <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="glass-card rounded-xl h-32 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link to="/my-reports" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
        <ArrowLeft size={16} /> Back to Reports
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <StatusBadge status={report.status} />
            <span className="text-xs text-gray-500 font-mono bg-dark-700 px-2 py-1 rounded">{report.reference_code}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{report.title}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-400">
            <span className="flex items-center gap-1"><MapPin size={14} />{report.location_name}, {report.county_name}</span>
            <span className="flex items-center gap-1"><Clock size={14} />{formatRelativeTime(report.created_at)}</span>
            {report.is_anonymous ? (
              <span className="flex items-center gap-1"><Shield size={14} className="text-primary-400" />Anonymous</span>
            ) : (
              <span className="flex items-center gap-1"><User size={14} />{report.reporter_name}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Eye size={16} /> {report.views || 0}
          </div>
          <Button variant="secondary" size="sm" disabled={!isAuthenticated}
            onClick={() => upvote.mutate(id)}>
            <ThumbsUp size={16} /> {report.upvotes || 0}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <div className="px-6 pb-6">
              <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{report.description}</p>
            </div>
          </Card>

          {/* Evidence */}
          {report.media_urls && JSON.parse(report.media_urls || '[]').length > 0 && (
            <Card>
              <CardHeader><CardTitle>Evidence</CardTitle></CardHeader>
              <div className="px-6 pb-6 grid grid-cols-2 md:grid-cols-3 gap-3">
                {JSON.parse(report.media_urls).map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                    className="block rounded-xl overflow-hidden border border-dark-600 hover:border-primary-500/50 transition-colors">
                    <img src={url} alt={`Evidence ${i + 1}`} className="w-full h-32 object-cover" />
                  </a>
                ))}
              </div>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
            <div className="px-6 pb-6">
              {timeline.length === 0 ? (
                <p className="text-gray-500 text-sm">No updates yet</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-dark-600" />
                  <div className="space-y-6">
                    {timeline.map((event, i) => {
                      const Icon = timelineIcons[event.status] || Clock;
                      return (
                        <div key={i} className="relative flex gap-4 pl-2">
                          <div className="w-8 h-8 rounded-full bg-dark-700 border border-dark-600 flex items-center justify-center z-10 shrink-0">
                            <Icon size={14} className="text-primary-400" />
                          </div>
                          <div className="flex-1 pt-1">
                            <p className="text-sm font-medium text-white capitalize">{event.status?.replace('_', ' ')}</p>
                            {event.comment && <p className="text-sm text-gray-400 mt-1">{event.comment}</p>}
                            <p className="text-xs text-gray-600 mt-1">{formatDate(event.created_at)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Risk Score */}
          {report.ai_risk_score != null && (
            <Card className="text-center p-6">
              <p className="text-sm text-gray-400 mb-3">AI Risk Assessment</p>
              <RiskGauge value={report.ai_risk_score} />
              <p className={`text-sm font-medium mt-2 ${getRiskColor(report.ai_risk_score)}`}>
                {getRiskLabel(report.ai_risk_score)}
              </p>
            </Card>
          )}

          {/* Details */}
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <div className="px-6 pb-6 space-y-3 text-sm">
              {[
                ['Category', <span className="flex items-center gap-1">{category?.icon} {category?.label}</span>],
                ['Priority', <span className="capitalize">{report.priority}</span>],
                ['County', report.county_name],
                ['Department', report.department_name || 'Unassigned'],
                ['Assigned To', report.assigned_officer_name || 'Unassigned'],
                ['Submitted', formatDate(report.created_at)],
                ['Last Updated', formatDate(report.updated_at)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-500">{label}</span>
                  <span className="text-white text-right">{value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Location Map Placeholder */}
          {report.latitude && report.longitude && (
            <Card>
              <CardHeader><CardTitle>Location</CardTitle></CardHeader>
              <div className="px-6 pb-6">
                <div className="bg-dark-700 rounded-xl h-48 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin size={24} className="mx-auto text-primary-400 mb-2" />
                    <p className="text-xs text-gray-500">{report.latitude}, {report.longitude}</p>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
