import { useCallback, useEffect, useState } from 'react';
import { Check, MapPin, Search, XCircle } from 'lucide-react';
import {
  assignAdminReport,
  fetchAdminDepartments,
  fetchAdminReports,
  updateAdminReportStatus,
  type AdminDepartmentRow,
  type AdminReportRow,
} from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';

export function AdminReportManager() {
  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selected, setSelected] = useState<AdminReportRow | null>(null);
  const [remarks, setRemarks] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reps, depts] = await Promise.all([
        fetchAdminReports({
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
          category: categoryFilter || undefined,
          search: search || undefined,
        }),
        fetchAdminDepartments(),
      ]);
      setReports(reps);
      setDepartments(depts);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (nextStatus: string) => {
    if (!selected) return;
    setActionMsg(null);
    try {
      await updateAdminReportStatus(selected.id, {
        status: nextStatus,
        remarks: remarks || undefined,
        note: remarks || `Admin transitioned status to ${nextStatus}`,
      });
      setActionMsg(`Updated ${selected.report_code} to ${nextStatus}.`);
      setSelected(null);
      setRemarks('');
      await load();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleAssignDept = async () => {
    if (!selected || !selectedDeptId) return;
    setActionMsg(null);
    try {
      await assignAdminReport(selected.id, {
        departmentId: selectedDeptId,
        note: remarks || undefined,
      });
      setActionMsg(`Assigned ${selected.report_code} to selected department.`);
      setSelected(null);
      setRemarks('');
      await load();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Failed to assign department.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Report Management</h2>
        {actionMsg && (
          <span className="font-mono-telemetry text-xs px-3 py-1 rounded-full bg-[#00F0FF]/15 text-[#00F0FF]">
            {actionMsg}
          </span>
        )}
      </div>

      {/* Filters */}
      <GlassCard interactive={false} className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code or title..."
            aria-label="Search reports"
            className="w-full rounded-xl bg-[#060913] border border-white/15 pl-9 pr-3 py-2 text-xs text-[#F8FAFC]"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Statuses</option>
          {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Duplicate'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Priorities</option>
          {['low', 'medium', 'high', 'critical'].map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Categories</option>
          {['road', 'sanitation', 'water', 'lighting', 'traffic', 'infrastructure', 'environment'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Table/List */}
        <GlassCard interactive={false} className="lg:col-span-7 p-4 overflow-x-auto">
          {loading ? (
            <p className="text-xs text-[#94A3B8] py-6 text-center">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-6 text-center">No matching reports found.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#94A3B8] font-mono-telemetry">
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Priority</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3 font-mono-telemetry text-[#00F0FF]">{r.report_code}</td>
                    <td className="py-2.5 pr-3 font-medium text-[#F8FAFC]">{r.title}</td>
                    <td className="py-2.5 pr-3">{r.status}</td>
                    <td className="py-2.5 pr-3 uppercase font-mono-telemetry">{r.priority}</td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(r);
                          setRemarks(r.admin_remarks ?? '');
                          setSelectedDeptId(r.department_id ?? '');
                        }}
                        className="text-[#00F0FF] hover:underline cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </GlassCard>

        {/* Inspector Drawer/Panel */}
        <GlassCard interactive={false} className="lg:col-span-5 p-5 space-y-4">
          {!selected ? (
            <p className="text-xs text-[#94A3B8] py-8 text-center">
              Select a report from the queue to inspect coordinates, assign a department, or update status.
            </p>
          ) : (
            <>
              <div>
                <span className="font-mono-telemetry text-xs text-[#00F0FF]">{selected.report_code}</span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">{selected.title}</h3>
                <p className="mt-1 text-xs text-[#94A3B8]">{selected.description}</p>
                <p className="mt-2 text-[11px] font-mono-telemetry text-[#94A3B8] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                  {selected.neighborhood_name ?? 'Visakhapatnam'} ({selected.latitude.toFixed(4)}, {selected.longitude.toFixed(4)})
                </p>
              </div>

              <div>
                <label htmlFor="admin-remarks" className="block text-xs text-[#94A3B8] mb-1">
                  Administrative Remarks / Rejection Reason
                </label>
                <textarea
                  id="admin-remarks"
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional remark or rejection reason..."
                  className="w-full rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="assign-dept" className="block text-xs text-[#94A3B8]">
                  Assign Department
                </label>
                <div className="flex gap-2">
                  <select
                    id="assign-dept"
                    value={selectedDeptId}
                    onChange={(e) => setSelectedDeptId(e.target.value)}
                    className="flex-1 rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
                  >
                    <option value="">Select department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <PulseButton variant="secondary" size="sm" onClick={handleAssignDept} disabled={!selectedDeptId}>
                    Assign
                  </PulseButton>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
                <PulseButton variant="primary" size="sm" onClick={() => handleStatusChange('Verified')}>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verify</span>
                </PulseButton>
                <PulseButton variant="secondary" size="sm" onClick={() => handleStatusChange('In Progress')}>
                  In Progress
                </PulseButton>
                <PulseButton variant="secondary" size="sm" onClick={() => handleStatusChange('Resolved')}>
                  Resolve
                </PulseButton>
                <PulseButton variant="coral" size="sm" onClick={() => handleStatusChange('Rejected')}>
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reject</span>
                </PulseButton>
              </div>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
