import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { fetchAdminDepartments, type AdminDepartmentRow } from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';

export function AdminDepartments() {
  const [departments, setDepartments] = useState<AdminDepartmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDepartments()
      .then(setDepartments)
      .catch(() => setDepartments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Department Management</h2>
        <p className="text-xs text-[#94A3B8]">
          Workload distribution across municipal-domain response categories
        </p>
      </div>

      {loading ? (
        <p className="text-xs text-[#94A3B8]">Loading departments...</p>
      ) : departments.length === 0 ? (
        <GlassCard interactive={false} className="p-6 text-xs text-[#94A3B8]">
          No department workload records available (database offline or migration pending).
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.map((d) => (
            <GlassCard key={d.id} interactive={false} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center mb-3">
                  <Building2 className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">{d.name}</h3>
                <p className="mt-1 text-xs text-[#94A3B8]">{d.description}</p>
              </div>

              <div className="pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-[11px] font-mono-telemetry">
                <div>
                  <span className="block text-[#94A3B8]">Assigned</span>
                  <span className="text-[#F8FAFC] font-bold">{d.assigned_reports}</span>
                </div>
                <div>
                  <span className="block text-[#94A3B8]">Pending</span>
                  <span className="text-[#F59E0B] font-bold">{d.pending_issues}</span>
                </div>
                <div>
                  <span className="block text-[#94A3B8]">Resolved</span>
                  <span className="text-[#10B981] font-bold">{d.resolved_issues}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
