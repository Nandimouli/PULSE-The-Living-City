import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getSupabaseClient, isSupabaseClientConfigured } from '../services/supabaseClient';

export type ConnectionState = 'live' | 'reconnecting' | 'offline';

export interface RealtimePayloadEvent {
  table: 'civic_reports' | 'report_confirmations' | 'report_comments' | 'notifications';
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  record: Record<string, unknown>;
}

type Listener = (event: RealtimePayloadEvent) => void;
type ReconnectCallback = () => void;

interface RealtimeContextValue {
  status: ConnectionState;
  subscribe: (listener: Listener) => () => void;
  onReconnect: (cb: ReconnectCallback) => () => void;
  setUserId: (id: string | null) => void;
}

const RealtimeContext = createContext<RealtimeContextValue>({
  status: 'offline',
  subscribe: () => () => {},
  onReconnect: () => () => {},
  setUserId: () => {},
});

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ConnectionState>('offline');
  const [userId, setUserId] = useState<string | null>(null);
  const listenersRef = useRef<Set<Listener>>(new Set());
  const reconnectCbsRef = useRef<Set<ReconnectCallback>>(new Set());
  const seenEventsRef = useRef<Set<string>>(new Set());
  const wasDisconnectedRef = useRef(false);

  const dispatchEvent = useCallback((evt: RealtimePayloadEvent) => {
    const id = String(evt.record?.id ?? evt.record?.report_id ?? '');
    const stamp = String(evt.record?.updated_at ?? evt.record?.created_at ?? '');
    const dedupeKey = `${evt.table}:${evt.eventType}:${id}:${stamp}`;

    if (id && seenEventsRef.current.has(dedupeKey)) {
      return;
    }
    if (id) {
      seenEventsRef.current.add(dedupeKey);
      if (seenEventsRef.current.size > 200) {
        const first = seenEventsRef.current.values().next().value;
        if (first) seenEventsRef.current.delete(first);
      }
    }

    listenersRef.current.forEach((fn) => fn(evt));
  }, []);

  useEffect(() => {
    if (!isSupabaseClientConfigured) {
      setStatus('offline');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus('offline');
      return;
    }

    setStatus('reconnecting');

    const publicChannel = supabase
      .channel('pulse-public-city')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'civic_reports',
          filter: 'visibility=eq.public',
        },
        (payload) => {
          dispatchEvent({
            table: 'civic_reports',
            eventType: payload.eventType,
            record: (payload.new || payload.old || {}) as Record<string, unknown>,
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'report_confirmations' },
        (payload) => {
          dispatchEvent({
            table: 'report_confirmations',
            eventType: payload.eventType,
            record: (payload.new || payload.old || {}) as Record<string, unknown>,
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'report_comments' },
        (payload) => {
          dispatchEvent({
            table: 'report_comments',
            eventType: payload.eventType,
            record: (payload.new || payload.old || {}) as Record<string, unknown>,
          });
        }
      )
      .subscribe((chanStatus) => {
        if (chanStatus === 'SUBSCRIBED') {
          setStatus('live');
          if (wasDisconnectedRef.current) {
            wasDisconnectedRef.current = false;
            reconnectCbsRef.current.forEach((cb) => cb());
          }
        } else if (chanStatus === 'CHANNEL_ERROR' || chanStatus === 'TIMED_OUT') {
          wasDisconnectedRef.current = true;
          setStatus('reconnecting');
        } else if (chanStatus === 'CLOSED') {
          wasDisconnectedRef.current = true;
          setStatus('offline');
        }
      });

    let privateChannel: ReturnType<typeof supabase.channel> | null = null;
    if (userId) {
      privateChannel = supabase
        .channel(`pulse-user-${userId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            dispatchEvent({
              table: 'notifications',
              eventType: payload.eventType,
              record: (payload.new || payload.old || {}) as Record<string, unknown>,
            });
          }
        )
        .subscribe();
    }

    const handleOnline = () => {
      setStatus('reconnecting');
      reconnectCbsRef.current.forEach((cb) => cb());
    };
    const handleOffline = () => {
      wasDisconnectedRef.current = true;
      setStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      supabase.removeChannel(publicChannel);
      if (privateChannel) supabase.removeChannel(privateChannel);
    };
  }, [userId, dispatchEvent]);

  const subscribe = useCallback((listener: Listener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const onReconnect = useCallback((cb: ReconnectCallback) => {
    reconnectCbsRef.current.add(cb);
    return () => {
      reconnectCbsRef.current.delete(cb);
    };
  }, []);

  const value = useMemo(
    () => ({ status, subscribe, onReconnect, setUserId }),
    [status, subscribe, onReconnect]
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
