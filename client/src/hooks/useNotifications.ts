import { useCallback, useEffect, useState } from 'react';
import { useRealtime } from '../context/RealtimeContext';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from '../services/notificationService';

export function useNotifications(userId: string | null) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { subscribe, onReconnect, setUserId } = useRealtime();

  useEffect(() => {
    setUserId(userId);
  }, [userId, setUserId]);

  const load = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setUnreadCount(0);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchNotifications();
      setItems(data.items);
      setUnreadCount(data.unreadCount);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribe((evt) => {
      if (evt.table === 'notifications') {
        load();
      }
    });
    const unsubReconnect = onReconnect(load);
    return () => {
      unsub();
      unsubReconnect();
    };
  }, [userId, subscribe, onReconnect, load]);

  const markRead = useCallback(async (id: string) => {
    await markNotificationRead(id);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read_at: item.read_at ?? new Date().toISOString() } : item
      )
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await markAllNotificationsRead();
    const now = new Date().toISOString();
    setItems((prev) => prev.map((item) => ({ ...item, read_at: item.read_at ?? now })));
    setUnreadCount(0);
  }, []);

  return { items, unreadCount, loading, error, reload: load, markRead, markAllRead };
}
