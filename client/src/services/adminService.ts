import { apiRequest } from './apiClient';

export interface AdminOverviewData {
  totalCitizens: number;
  totalReports: number;
  pendingReports: number;
  verifiedReports: number;
  resolvedReports: number;
  criticalIssues: number;
  activeNeighborhoods: number;
  avgResolutionHours: number | null;
  engagement: { confirmations: number; comments: number };
  cityHealthIndex: {
    score: number | null;
    sufficientData: boolean;
    confidence: string;
  };
}

export interface AdminReportRow {
  id: string;
  report_code: string;
  reporter_name: string;
  neighborhood_id: string | null;
  neighborhood_name: string | null;
  department_id: string | null;
  department_name: string | null;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  visibility: string;
  admin_remarks: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface AdminDepartmentRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  assigned_reports: number;
  pending_issues: number;
  resolved_issues: number;
  avgResolutionHours: number | null;
}

export interface AdminCitizenRow {
  id: string;
  full_name: string;
  role: 'citizen' | 'moderator' | 'admin';
  created_at: string;
  total_reports: number;
  verified_reports: number;
  resolved_reports: number;
  confirmations_given: number;
}

export interface AdminAuditLogRow {
  id: string;
  report_code: string;
  actor_name: string | null;
  previous_status: string | null;
  new_status: string;
  event_description: string;
  created_at: string;
}

export interface AdminAnnouncementRow {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  neighborhood_name: string | null;
  created_at: string;
}

export async function fetchAdminOverview() {
  const res = await apiRequest<{ overview: AdminOverviewData }>('/admin/overview');
  return res.overview;
}

export async function fetchAdminReports(params?: {
  status?: string;
  category?: string;
  priority?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set('status', params.status);
  if (params?.category) qs.set('category', params.category);
  if (params?.priority) qs.set('priority', params.priority);
  if (params?.search) qs.set('search', params.search);
  const res = await apiRequest<{ reports: AdminReportRow[] }>(
    `/admin/reports${qs.toString() ? `?${qs.toString()}` : ''}`
  );
  return res.reports;
}

export async function updateAdminReportStatus(
  id: string,
  payload: { status: string; note?: string; remarks?: string }
) {
  return apiRequest(`/admin/reports/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function assignAdminReport(
  id: string,
  payload: { departmentId?: string; assigneeId?: string; note?: string }
) {
  return apiRequest(`/admin/reports/${id}/assign`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminDepartments() {
  const res = await apiRequest<{ departments: AdminDepartmentRow[] }>('/admin/departments');
  return res.departments;
}

export async function fetchAdminCitizens(search?: string, page = 1) {
  const qs = new URLSearchParams({ page: String(page), limit: '20' });
  if (search) qs.set('search', search);
  return apiRequest<{ items: AdminCitizenRow[]; page: number; limit: number }>(
    `/admin/citizens?${qs.toString()}`
  );
}

export async function updateCitizenRole(id: string, role: 'citizen' | 'moderator' | 'admin') {
  return apiRequest(`/admin/citizens/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function fetchModerationQueue() {
  return apiRequest<{
    pendingReports: AdminReportRow[];
    flaggedComments: {
      id: string;
      report_id: string;
      report_code: string;
      comment: string;
      author_name: string;
      flag_count: number;
      created_at: string;
    }[];
    duplicateReports: AdminReportRow[];
  }>('/admin/moderation');
}

export async function moderateCommentAction(commentId: string, action: 'dismiss' | 'remove') {
  return apiRequest(`/admin/moderation/comments/${commentId}`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });
}

export async function fetchAdminAnalytics(days = 30) {
  const res = await apiRequest<{
    analytics: {
      days: number;
      byCategory: { category: string; count: number }[];
      byNeighborhood: { neighborhood: string; count: number }[];
      byStatus: { status: string; count: number }[];
      byPriority: { priority: string; count: number }[];
      overTime: { day: string; count: number }[];
      departmentWorkload: AdminDepartmentRow[];
    };
  }>(`/admin/analytics?days=${days}`);
  return res.analytics;
}

export async function fetchAdminAnnouncements() {
  const res = await apiRequest<{ announcements: AdminAnnouncementRow[] }>('/admin/announcements');
  return res.announcements;
}

export async function publishAdminAnnouncement(payload: {
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
}) {
  return apiRequest('/admin/announcements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminAuditLogs() {
  const res = await apiRequest<{ logs: AdminAuditLogRow[] }>('/admin/audit-logs');
  return res.logs;
}
