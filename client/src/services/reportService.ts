import type { IssueCategory, IssueStatus } from '../types/pulse';
import { apiRequest } from './apiClient';

export interface ApiReport {
  id: string;
  report_code: string;
  neighborhood_id: string | null;
  neighborhood_name: string | null;
  title: string;
  description: string;
  category: IssueCategory;
  status: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at?: string;
  resolved_at?: string | null;
  confirmation_count?: number;
  comment_count?: number;
}

export interface ReportEventItem {
  id: string;
  previous_status: string | null;
  new_status: string;
  event_description: string;
  created_at: string;
}

export interface ReportCommentItem {
  id: string;
  report_id: string;
  user_id: string;
  comment: string;
  is_flagged: boolean;
  created_at: string;
  updated_at?: string;
  author_name: string;
}

export async function fetchReports(params?: {
  category?: IssueCategory;
  status?: IssueStatus | string;
  neighborhoodId?: string;
  sort?: 'newest' | 'oldest' | 'most_confirmed' | 'recently_resolved';
  page?: number;
  limit?: number;
}): Promise<{ items: ApiReport[]; page: number; limit: number }> {
  const search = new URLSearchParams();
  if (params?.category) search.set('category', params.category);
  if (params?.status) search.set('status', params.status);
  if (params?.neighborhoodId) search.set('neighborhoodId', params.neighborhoodId);
  if (params?.sort) search.set('sort', params.sort);
  if (params?.page) search.set('page', String(params.page));
  if (params?.limit) search.set('limit', String(params.limit));

  const qs = search.toString();
  return apiRequest(`/reports${qs ? `?${qs}` : ''}`);
}

export async function fetchReportById(id: string) {
  return apiRequest<{ report: ApiReport & { events: ReportEventItem[] } }>(`/reports/${id}`);
}

export async function trackReportByCode(code: string) {
  return apiRequest<{ report: ApiReport & { events: ReportEventItem[] } }>(
    `/reports/track/${encodeURIComponent(code)}`
  );
}

export async function fetchNearbyReports(lat: number, lng: number, radiusMeters = 500) {
  return apiRequest<{ reports: ApiReport[] }>(
    `/reports/nearby?lat=${lat}&lng=${lng}&radiusMeters=${radiusMeters}`
  );
}

export async function createCivicReport(formData: FormData) {
  return apiRequest<{ report: ApiReport }>('/reports', {
    method: 'POST',
    body: formData,
  });
}

export async function confirmCivicReport(id: string) {
  return apiRequest<{ confirmed: boolean; confirmationCount: number }>(
    `/reports/${id}/confirm`,
    { method: 'POST' }
  );
}

export async function unconfirmCivicReport(id: string) {
  return apiRequest<{ confirmed: boolean; confirmationCount: number }>(
    `/reports/${id}/confirm`,
    { method: 'DELETE' }
  );
}

export async function followCivicReport(id: string) {
  return apiRequest<{ following: boolean }>(`/reports/${id}/follow`, { method: 'POST' });
}

export async function unfollowCivicReport(id: string) {
  return apiRequest<{ following: boolean }>(`/reports/${id}/follow`, { method: 'DELETE' });
}

export async function fetchReportComments(id: string) {
  return apiRequest<{ comments: ReportCommentItem[] }>(`/reports/${id}/comments`);
}

export async function addReportComment(id: string, comment: string) {
  return apiRequest<{ comment: ReportCommentItem }>(`/reports/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ comment }),
  });
}

export async function updateReportComment(reportId: string, commentId: string, comment: string) {
  return apiRequest<{ comment: ReportCommentItem }>(
    `/reports/${reportId}/comments/${commentId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ comment }),
    }
  );
}

export async function deleteReportComment(reportId: string, commentId: string) {
  return apiRequest<{ deleted: boolean; id: string }>(
    `/reports/${reportId}/comments/${commentId}`,
    { method: 'DELETE' }
  );
}

export async function flagReportComment(reportId: string, commentId: string, reason: string) {
  return apiRequest<{ flagged: boolean }>(
    `/reports/${reportId}/comments/${commentId}/flag`,
    {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }
  );
}
