import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import {
  fetchAdminCitizens,
  updateCitizenRole,
  type AdminCitizenRow,
} from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';

interface AdminCitizensProps {
  isAdmin: boolean;
}

export function AdminCitizens({ isAdmin }: AdminCitizensProps) {
  const [citizens, setCitizens] = useState<AdminCitizenRow[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminCitizens(search || undefined, page);
      setCitizens(res.items);
    } catch {
      setCitizens([]);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRoleChange = async (id: string, role: 'citizen' | 'moderator' | 'admin') => {
    try {
      await updateCitizenRole(id, role);
      setMsg('Role updated.');
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Citizen Management</h2>
          <p className="text-xs text-[#94A3B8]">
            Registered contributors &amp; role assignments (private emails omitted)
          </p>
        </div>
        {msg && <span className="font-mono-telemetry text-xs text-[#00F0FF]">{msg}</span>}
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search citizen name..."
          aria-label="Search citizens"
          className="w-full rounded-xl bg-[#0D1326] border border-white/15 pl-9 pr-3 py-2 text-xs text-[#F8FAFC]"
        />
      </div>

      <GlassCard interactive={false} className="p-4 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-[#94A3B8] py-6 text-center">Loading citizens...</p>
        ) : citizens.length === 0 ? (
          <p className="text-xs text-[#94A3B8] py-6 text-center">No citizen records available.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8] font-mono-telemetry">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Reports</th>
                <th className="py-2 pr-3">Verified</th>
                <th className="py-2 pr-3">Resolved</th>
                <th className="py-2">Confirmations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {citizens.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3 font-medium text-[#F8FAFC]">{c.full_name}</td>
                  <td className="py-2.5 pr-3">
                    {isAdmin ? (
                      <select
                        aria-label={`Role for ${c.full_name}`}
                        value={c.role}
                        onChange={(e) =>
                          handleRoleChange(c.id, e.target.value as 'citizen' | 'moderator' | 'admin')
                        }
                        className="rounded-lg bg-[#060913] border border-white/15 px-2 py-1 text-xs text-[#F8FAFC]"
                      >
                        <option value="citizen">citizen</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                    ) : (
                      <span className="font-mono-telemetry">{c.role}</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 font-mono-telemetry">{c.total_reports}</td>
                  <td className="py-2.5 pr-3 font-mono-telemetry text-[#00F0FF]">{c.verified_reports}</td>
                  <td className="py-2.5 pr-3 font-mono-telemetry text-[#10B981]">{c.resolved_reports}</td>
                  <td className="py-2.5 font-mono-telemetry">{c.confirmations_given}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt-4 flex items-center justify-between">
          <PulseButton variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </PulseButton>
          <span className="font-mono-telemetry text-xs text-[#94A3B8]">Page {page}</span>
          <PulseButton
            variant="ghost"
            size="sm"
            disabled={citizens.length < 20}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </PulseButton>
        </div>
      </GlassCard>
    </div>
  );
}
