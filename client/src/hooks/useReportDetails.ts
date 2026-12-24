import { useEffect, useState } from 'react';
import { type ApiReport, fetchReportById } from '../services/reportService';

export function useReportDetails(reportId: string | null) {
  const [report, setReport] = useState<(ApiReport & { events: unknown[] }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reportId) {
      setReport(null);
      return;
    }

    let active = true;
    setLoading(true);

    fetchReportById(reportId)
      .then((res) => {
        if (active) {
          setReport(res.report);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load report details.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reportId]);

  return { report, loading, error };
}
