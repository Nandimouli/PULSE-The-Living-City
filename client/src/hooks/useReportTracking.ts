import { useCallback, useState } from 'react';
import {
  type ApiReport,
  type ReportEventItem,
  trackReportByCode,
} from '../services/reportService';

export function useReportTracking() {
  const [report, setReport] = useState<(ApiReport & { events: ReportEventItem[] }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const track = useCallback(async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await trackReportByCode(trimmed);
      setReport(res.report);
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : 'Unable to find report with that tracking code.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { report, loading, error, track };
}
