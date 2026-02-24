/**
 * React Query hooks for API data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import toast from 'react-hot-toast';

// ===== AUTH =====
export const useLogin = () => {
  return useMutation({
    mutationFn: (data) => api.post('/auth/login', data),
    onError: (err) => toast.error(err.message || 'Login failed'),
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data) => api.post('/auth/register', data),
    onError: (err) => {
      if (err.errors && Array.isArray(err.errors)) {
        err.errors.forEach(e => toast.error(e.message || e));
      } else {
        toast.error(err.message || 'Registration failed');
      }
    },
  });
};

// ===== REPORTS =====
export const useReports = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => api.get(`/reports?${params.toString()}`),
  });
};

export const useReport = (id) => {
  return useQuery({
    queryKey: ['report', id],
    queryFn: () => api.get(`/reports/${id}`),
    enabled: !!id,
  });
};

export const useMyReports = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['my-reports', filters],
    queryFn: () => api.get(`/reports/my?${params.toString()}`),
  });
};

export const useCreateReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => {
      if (data instanceof FormData) {
        return api.post('/reports', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      return api.post('/reports', data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reports'] });
      qc.invalidateQueries({ queryKey: ['my-reports'] });
      toast.success('Report submitted successfully');
    },
    onError: (err) => toast.error(err.message || 'Failed to submit report'),
  });
};

export const useUpdateReportStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }) => api.put(`/reports/${id}/status`, { status, notes }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['report', id] });
      qc.invalidateQueries({ queryKey: ['reports'] });
      toast.success('Status updated');
    },
  });
};

export const useUpvoteReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.post(`/reports/${id}/upvote`),
    onSuccess: (_, id) => qc.invalidateQueries({ queryKey: ['report', id] }),
  });
};

// ===== GOVERNANCE =====
export const useCounties = () => {
  return useQuery({
    queryKey: ['counties'],
    queryFn: () => api.get('/governance/counties'),
    staleTime: 30 * 60 * 1000,
  });
};

export const useCountyDetail = (id) => {
  return useQuery({
    queryKey: ['county', id],
    queryFn: () => api.get(`/governance/counties/${id}`),
    enabled: !!id,
  });
};

export const useRiskIndices = () => {
  return useQuery({
    queryKey: ['risk-indices'],
    queryFn: () => api.get('/governance/risk'),
  });
};

export const useCountyRisk = (id) => {
  return useQuery({
    queryKey: ['county-risk', id],
    queryFn: () => api.get(`/governance/risk/${id}`),
    enabled: !!id,
  });
};

export const useDepartmentRanking = () => {
  return useQuery({
    queryKey: ['department-ranking'],
    queryFn: () => api.get('/governance/departments/ranking'),
  });
};

// ===== ANALYTICS =====
export const useDashboard = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/analytics/dashboard'),
  });
};

export const useMonthlyTrends = (months = 12) => {
  return useQuery({
    queryKey: ['monthly-trends', months],
    queryFn: () => api.get(`/analytics/trends?months=${months}`),
  });
};

export const useCategoryBreakdown = (countyId = null) => {
  return useQuery({
    queryKey: ['category-breakdown', countyId],
    queryFn: () => api.get(`/analytics/categories${countyId ? `?county_id=${countyId}` : ''}`),
  });
};

export const useHeatmapData = (countyId = null) => {
  return useQuery({
    queryKey: ['heatmap', countyId],
    queryFn: () => api.get(`/analytics/heatmap${countyId ? `?county_id=${countyId}` : ''}`),
  });
};

// ===== SECURITY =====
export const useAlerts = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['alerts', filters],
    queryFn: () => api.get(`/security/alerts?${params.toString()}`),
  });
};

export const usePublicAlerts = () => {
  return useQuery({
    queryKey: ['public-alerts'],
    queryFn: () => api.get('/security/public'),
  });
};

export const useConflictMap = () => {
  return useQuery({
    queryKey: ['conflict-map'],
    queryFn: () => api.get('/security/conflict-map'),
  });
};

// ===== BUDGET =====
export const useBudgetProjects = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['budget-projects', filters],
    queryFn: () => api.get(`/budget?${params.toString()}`),
  });
};

export const useBudgetOverview = () => {
  return useQuery({
    queryKey: ['budget-overview'],
    queryFn: () => api.get('/budget/overview'),
  });
};

// ===== DEPARTMENTS =====
export const useDepartments = () => {
  return useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments'),
    staleTime: 30 * 60 * 1000,
  });
};

// ===== ADMIN =====
export const useNotifications = (filters = {}) => {
  return useQuery({
    queryKey: ['notifications', filters],
    queryFn: () => api.get(`/admin/notifications?${new URLSearchParams(filters).toString()}`),
  });
};

export const useUnreadCount = () => {
  return useQuery({
    queryKey: ['unread-count'],
    queryFn: () => api.get('/admin/notifications/unread-count'),
    refetchInterval: 30000,
  });
};

export const useUsers = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => api.get(`/users?${params.toString()}`),
  });
};

export const useSystemStats = () => {
  return useQuery({
    queryKey: ['system-stats'],
    queryFn: () => api.get('/admin/system-stats'),
  });
};

export const useAuditLogs = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  return useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: () => api.get(`/admin/audit-logs?${params.toString()}`),
  });
};
