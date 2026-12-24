import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Map,
  Megaphone,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { AdminAnalytics } from '../components/admin/AdminAnalytics';
import { AdminAnnouncements } from '../components/admin/AdminAnnouncements';
import { AdminCitizens } from '../components/admin/AdminCitizens';
import { AdminCityMap } from '../components/admin/AdminCityMap';
import { AdminDepartments } from '../components/admin/AdminDepartments';
import { AdminModeration } from '../components/admin/AdminModeration';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminReportManager } from '../components/admin/AdminReportManager';
import { GlassCard } from '../components/common/GlassCard';
import { ProfileModal } from '../components/common/ProfileModal';
import { PulseButton } from '../components/common/PulseButton';
import { useAuth } from '../hooks/useAuth';
import {
  fetchAdminOverview,
  fetchAdminReports,
  type AdminOverviewData,
  type AdminReportRow,
} from '../services/adminService';

type AdminTab =
  | 'overview'
  | 'reports'
  | 'map'
  | 'departments'
  | 'citizens'
  | 'moderation'
  | 'analytics'
  | 'announcements';

interface AdminControlRoomProps {
  onBackHome: () => void;
}

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'reports', label: 'Reports', icon: ClipboardList },
  { id: 'map', label: 'Admin Map', icon: Map },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'citizens', label: 'Citizens', icon: Users },
  { id: 'moderation', label: 'Moderation', icon: ShieldAlert },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
];

export function AdminControlRoom({ onBackHome }: AdminControlRoomProps) {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [profileOpen, setProfileOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [mapReports, setMapReports] = useState<AdminReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthorized = user?.role === 'moderator' || user?.role === 'admin';

  useEffect(() => {
    if (!isAuthorized) return;
    setLoading(true);
    Promise.all([fetchAdminOverview(), fetchAdminReports()])
      .then(([ov, reps]) => {
        setOverview(ov);
        setMapReports(reps);
        setError(null);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to connect to Admin API.');
      })
      .finally(() => setLoading(false));
  }, [isAuthorized]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060913] text-[#F8FAFC] flex items-center justify-center font-mono-telemetry text-sm">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#060913] text-[#F8FAFC] flex items-center justify-center p-6">
        <GlassCard interactive={false} className="max-w-md w-full p-7 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#FF4D6D] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold">Admin Control Room</h1>
          <p className="text-sm text-[#94A3B8]">
            {user
              ? `Signed in as ${user.email} (${user.role}). Moderator or Administrator role is required.`
              : 'Sign in with an authorized Moderator or Administrator account to access the PULSE Command Center.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <PulseButton variant="primary" size="sm" onClick={() => setProfileOpen(true)}>
              {user ? 'Account Details' : 'Sign In'}
            </PulseButton>
            <PulseButton variant="secondary" size="sm" onClick={onBackHome}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to City</span>
            </PulseButton>
          </div>
        </GlassCard>
        <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060913] text-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#050811] p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-display font-bold tracking-[0.14em] text-base text-[#00F0FF]">
              PULSE ADMIN
            </span>
            <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
              {user.role.toUpperCase()} · Vizag
            </p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>City</span>
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0" aria-label="Admin sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {activeTab === 'overview' && <AdminOverview data={overview} loading={loading} error={error} />}
        {activeTab === 'reports' && <AdminReportManager />}
        {activeTab === 'map' && <AdminCityMap reports={mapReports} />}
        {activeTab === 'departments' && <AdminDepartments />}
        {activeTab === 'citizens' && <AdminCitizens isAdmin={user.role === 'admin'} />}
        {activeTab === 'moderation' && <AdminModeration />}
        {activeTab === 'analytics' && <AdminAnalytics />}
        {activeTab === 'announcements' && <AdminAnnouncements />}
      </main>
    </div>
  );
}
