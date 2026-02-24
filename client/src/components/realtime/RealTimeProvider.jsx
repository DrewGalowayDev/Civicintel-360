import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket, subscribeToEvent, unsubscribeFromEvent } from '../../lib/socket';
import toast from 'react-hot-toast';
import { AlertTriangle, FileText, CheckCircle } from 'lucide-react';

/**
 * Hook to subscribe to real-time Socket.io events and auto-invalidate queries.
 * Drop this into any mounted component (e.g., DashboardLayout).
 */
export function useRealTimeUpdates() {
  const queryClient = useQueryClient();

  const handleNewReport = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ['reports'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['my-reports'] });
    toast(
      `New report in ${data.county_name || 'a county'}: ${data.title || 'Untitled'}`,
      { icon: '📋', duration: 5000 }
    );
  }, [queryClient]);

  const handleReportStatusChange = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ['reports'] });
    queryClient.invalidateQueries({ queryKey: ['report', String(data.report_id)] });
    queryClient.invalidateQueries({ queryKey: ['my-reports'] });
    toast.success(`Report ${data.reference_code || ''} updated to "${data.status}"`, { duration: 4000 });
  }, [queryClient]);

  const handleNewAlert = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ['alerts'] });
    queryClient.invalidateQueries({ queryKey: ['public-alerts'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    toast(
      `Security Alert: ${data.title || 'New threat detected'}`,
      { icon: '🚨', duration: 6000 }
    );
  }, [queryClient]);

  const handleDashboardUpdate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  }, [queryClient]);

  const handleNotification = useCallback((data) => {
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    toast(data.message || 'New notification', { icon: '🔔', duration: 4000 });
  }, [queryClient]);

  useEffect(() => {
    subscribeToEvent('new_report', handleNewReport);
    subscribeToEvent('report_status_change', handleReportStatusChange);
    subscribeToEvent('new_alert', handleNewAlert);
    subscribeToEvent('dashboard_update', handleDashboardUpdate);
    subscribeToEvent('notification', handleNotification);

    return () => {
      unsubscribeFromEvent('new_report', handleNewReport);
      unsubscribeFromEvent('report_status_change', handleReportStatusChange);
      unsubscribeFromEvent('new_alert', handleNewAlert);
      unsubscribeFromEvent('dashboard_update', handleDashboardUpdate);
      unsubscribeFromEvent('notification', handleNotification);
    };
  }, [handleNewReport, handleReportStatusChange, handleNewAlert, handleDashboardUpdate, handleNotification]);
}

/**
 * Component wrapper — renders nothing, just activates real-time listeners
 */
export default function RealTimeProvider({ children }) {
  useRealTimeUpdates();
  return children || null;
}
