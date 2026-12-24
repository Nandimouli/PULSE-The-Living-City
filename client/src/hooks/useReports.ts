import { useCallback, useEffect, useState } from 'react';
import { type ApiReport, fetchReports } from '../services/reportService';
import type { DemoCivicMarker, IssueStatus } from '../types/pulse';

function mapApiStatusToUi(status: string): IssueStatus {
  const normalized = status.toLowerCase();
  if (normalized === 'verified' || normalized === 'assigned') return 'verified';
  if (normalized === 'in progress') return 'in_progress';
  if (normalized === 'resolved') return 'resolved';
  return 'pending';
}

function toMarker(r: ApiReport): DemoCivicMarker {
  return {
    id: r.id,
    neighborhoodId: r.neighborhood_id ?? 'rk-beach',
    title: r.title,
    description: r.description,
    category: r.category,
    status: mapApiStatusToUi(r.status),
    severity: r.priority === 'critical' ? 'high' : r.priority,
    lat: r.latitude,
    lng: r.longitude,
    upvotes: r.confirmation_count ?? 0,
    reportedAt: new Date(r.created_at).toLocaleDateString(),
    isDemo: true,
  };
}

export function useReports() {
  const [reports, setReports] = useState<DemoCivicMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoFallback, setIsDemoFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchReports({ limit: 50 });
      setReports(res.items.map(toMarker));
      setIsDemoFallback(false);
      setError(null);
    } catch (err) {
      // Zero fake data on the live site: return empty array when backend/DB is offline
      setReports([]);
      setIsDemoFallback(true);
      setError(
        err instanceof Error ? err.message : 'Backend database offline.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return { reports, loading, isDemoFallback, error, reload: loadReports };
}
