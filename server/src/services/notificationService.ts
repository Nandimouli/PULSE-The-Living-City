import { query } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listUserNotifications(userId: string, limit = 30) {
  const result = await query(
    `SELECT
       n.id,
       n.report_id,
       r.report_code,
       n.message,
       n.read_at,
       n.created_at
     FROM public.notifications n
     LEFT JOIN public.civic_reports r ON r.id = n.report_id
     WHERE n.user_id = $1
     ORDER BY n.created_at DESC
     LIMIT $2`,
    [userId, limit]
  );

  const unreadRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM public.notifications WHERE user_id = $1 AND read_at IS NULL`,
    [userId]
  );

  return {
    items: result.rows,
    unreadCount: unreadRes.rows[0]?.count ?? 0,
  };
}

export async function markNotificationRead(notificationId: string, userId: string) {
  const result = await query(
    `UPDATE public.notifications
     SET read_at = COALESCE(read_at, NOW())
     WHERE id = $1 AND user_id = $2
     RETURNING id, read_at`,
    [notificationId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.');
  }
  return result.rows[0];
}

export async function markAllNotificationsRead(userId: string) {
  await query(
    `UPDATE public.notifications
     SET read_at = NOW()
     WHERE user_id = $1 AND read_at IS NULL`,
    [userId]
  );
  return { markedAllRead: true };
}
