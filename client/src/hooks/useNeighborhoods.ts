import { useEffect, useState } from 'react';
import { fetchNeighborhoods } from '../services/neighborhoodService';
import type { PilotNeighborhood } from '../types/pulse';
import { PILOT_NEIGHBORHOODS } from '../utils/geoDemoData';

export function useNeighborhoods() {
  const [neighborhoods, setNeighborhoods] = useState<PilotNeighborhood[]>(PILOT_NEIGHBORHOODS);
  const [loading, setLoading] = useState(true);
  const [isDemoFallback, setIsDemoFallback] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const apiList = await fetchNeighborhoods();
        if (!active || apiList.length === 0) {
          setIsDemoFallback(true);
          return;
        }
        const merged = PILOT_NEIGHBORHOODS.map((pilot) => {
          const match = apiList.find((a) => a.slug === pilot.id);
          return match
            ? {
                ...pilot,
                name: match.name,
                description: match.description,
                lat: match.latitude,
                lng: match.longitude,
              }
            : pilot;
        });
        setNeighborhoods(merged);
        setIsDemoFallback(false);
      } catch {
        if (active) {
          setNeighborhoods(PILOT_NEIGHBORHOODS);
          setIsDemoFallback(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return { neighborhoods, loading, isDemoFallback };
}
