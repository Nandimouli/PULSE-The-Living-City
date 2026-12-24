import { apiRequest } from './apiClient';

export interface NotificationItem {
  id: string;
  report_id: string | null;
  report_code: string | null;
  message: string;
  read_at: string | null;
  created_at: string;
}

export async function fetchNotifications() {
  return apiRequest<{ items: NotificationItem[]; unreadCount: number }>('/notifications');
}

export async function markNotificationRead(id: string) {
  return apiRequest<{ notification: { id: string; read_at: string } }>(
    `/notifications/${id}/read`,
    { method: 'PATCH' }
  );
}

export async function markAllNotificationsRead() {
  return apiRequest<{ markedAllRead: boolean }>('/notifications/read-all', {
    method: 'PATCH',
  });
}
