import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { fetchImpactPassport, type ImpactPassportData } from '../../services/profileService';

interface ImpactPassportProps {
  authenticated: boolean;
}

export function ImpactPassport({ authenticated }: ImpactPassportProps) {
  const [passport, setPassport] = useState<ImpactPassportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authenticated) {
      setPassport(null);
      return;
    }
    let active = true;
    setLoading(true);
    fetchImpactPassport()
      .then((data) => {
        if (active) {
          setPassport(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load Impact Passport.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated]);

  if (!authenticated) {
    return (
      <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-xs text-[#94A3B8]">
        Sign in to view your private Community Impact Passport and earned civic badges.
      </div>
    );
  }

  if (loading) {
    return <p className="text-xs text-[#94A3B8]">Loading Impact Passport...</p>;
  }

  if (error) {
    return <p className="text-xs text-[#FF4D6D]">{error}</p>;
  }

  if (!passport) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
          Community Impact Passport (Private)
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="block text-[11px] text-[#94A3B8]">Submitted</span>
          <span className="font-display text-lg font-bold text-[#F8FAFC]">
            {passport.totalSubmitted}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="block text-[11px] text-[#94A3B8]">Verified</span>
          <span className="font-display text-lg font-bold text-[#00F0FF]">
            {passport.verifiedReports}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="block text-[11px] text-[#94A3B8]">Resolved</span>
          <span className="font-display text-lg font-bold text-[#10B981]">
            {passport.resolvedReports}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="block text-[11px] text-[#94A3B8]">Confirmations</span>
          <span className="font-display text-lg font-bold text-[#8B5CF6]">
            {passport.confirmationsGiven}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 col-span-2 sm:col-span-2">
          <span className="block text-[11px] text-[#94A3B8]">Community Contributions</span>
          <span className="font-display text-lg font-bold text-[#F8FAFC]">
            {passport.communityContributions}
          </span>
        </div>
      </div>

      <div>
        <span className="block font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8] mb-2">
          Badges
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {passport.badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-xl p-2.5 border flex items-center gap-2.5 text-xs ${
                b.earned
                  ? 'bg-[#10B981]/10 border-[#10B981]/35 text-[#F8FAFC]'
                  : 'bg-white/[0.02] border-white/10 text-[#94A3B8]'
              }`}
            >
              {b.earned ? (
                <Award className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4 text-[#94A3B8]/60 shrink-0" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="font-medium truncate flex items-center gap-1">
                  {b.label}
                  {b.earned && <CheckCircle2 className="w-3 h-3 text-[#10B981]" />}
                </p>
                <p className="text-[10px] text-[#94A3B8] truncate">{b.criteria}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
