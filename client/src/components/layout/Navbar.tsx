import { useEffect, useState } from 'react';
import { Menu, Shield, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS } from '../../utils/demoData';
import { RealtimeConnectionStatus } from '../common/RealtimeConnectionStatus';
import { NotificationBell } from '../notifications/NotificationBell';
import { MobileMenu } from './MobileMenu';

interface NavbarProps {
  onOpenProfile: () => void;
  onSelectReport?: (reportId: string) => void;
  onNavigateAdmin?: () => void;
}

export function Navbar({ onOpenProfile, onSelectReport, onNavigateAdmin }: NavbarProps) {
  const { user } = useAuth();
  const isStaff = user?.role === 'moderator' || user?.role === 'admin';
  const [activeSection, setActiveSection] = useState<string>('discover');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const offsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Number.POSITIVE_INFINITY };
        return { id: item.id, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0] && offsets[0].top < 600) {
        setActiveSection(offsets[0].id);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto mx-auto max-w-6xl rounded-full px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between transition-all duration-300 ${
            scrolled
              ? 'glass-surface shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
              : 'bg-[#060913]/45 backdrop-blur-md border border-white/[0.08]'
          }`}
        >
          {/* Brand */}
          <a
            href="#discover"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('discover');
            }}
            className="flex items-center gap-2.5 group focus-visible:outline-none"
          >
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F0FF] opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00F0FF]" />
            </span>
            <span className="font-display font-bold tracking-[0.14em] text-base sm:text-lg text-[#F8FAFC]">
              PULSE
            </span>
            <span className="hidden xl:inline-block text-[11px] font-mono-telemetry uppercase tracking-wider text-[#94A3B8] border-l border-white/15 pl-2.5">
              Vizag
            </span>
          </a>

          {/* Desktop Links */}
          <ul className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/25'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <RealtimeConnectionStatus />
            </div>

            <NotificationBell onSelectReport={onSelectReport} />

            {isStaff && onNavigateAdmin && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                aria-label="Open Admin Control Room"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 text-xs font-semibold text-[#F8FAFC] hover:bg-[#8B5CF6]/30 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Open Citizen Profile & Impact Passport"
              className="hidden sm:inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-sm font-medium text-[#F8FAFC] hover:border-[#00F0FF]/50 hover:bg-white/[0.1] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
              <span>Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/[0.06] border border-white/15 text-[#F8FAFC] hover:border-[#00F0FF]/50 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu
        open={mobileOpen}
        activeSection={activeSection}
        onClose={() => setMobileOpen(false)}
        onNavigate={handleNavClick}
        onOpenProfile={onOpenProfile}
      />
    </>
  );
}
