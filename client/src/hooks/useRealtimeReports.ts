import { useEffect } from 'react';
import { useRealtime } from '../context/RealtimeContext';

export function useRealtimeReports(onRefresh: () => void) {
  const { subscribe, onReconnect } = useRealtime();

  useEffect(() => {
    const unsub = subscribe((evt) => {
      if (
        evt.table === 'civic_reports' ||
        evt.table === 'report_confirmations' ||
        evt.table === 'report_comments'
      ) {
        onRefresh();
      }
    });

    const unsubReconnect = onReconnect(() => {
      onRefresh();
    });

    return () => {
      unsub();
      unsubReconnect();
    };
  }, [subscribe, onReconnect, onRefresh]);
}
