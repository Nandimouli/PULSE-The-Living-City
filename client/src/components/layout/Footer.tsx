import { Code2, Globe, Mail } from 'lucide-react';
import { NAV_ITEMS } from '../../utils/demoData';

export function Footer() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#050811] py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
              <span className="font-display font-bold tracking-[0.14em] text-lg text-[#F8FAFC]">
                PULSE – THE LIVING CITY
              </span>
            </div>
            <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed max-w-md">
              &ldquo;Every city has a heartbeat. See it. Feel it. Change it.&rdquo; Built for the MGI
              Creative Web Development Challenge – 01, piloted for Visakhapatnam.
            </p>
            <p className="mt-3 text-xs text-[#94A3B8]/80 leading-relaxed max-w-md">
              Independent civic technology project. Not affiliated with or endorsed by GVMC or any
              government authority.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Navigation
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(item.id);
                    }}
                    className="text-sm text-[#94A3B8] hover:text-[#00F0FF] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Project & Social Placeholders */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Project Links
            </h3>
            <p className="mt-4 text-xs font-mono-telemetry text-[#94A3B8]">
              Phase 2: UI/UX &amp; Frontend
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#discover"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('discover');
                }}
                aria-label="Repository placeholder link"
                className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#94A3B8] hover:text-[#00F0FF] hover:border-[#00F0FF]/40 transition-colors"
              >
                <Code2 className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#live-city"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('live-city');
                }}
                aria-label="Visakhapatnam Pilot link"
                className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#94A3B8] hover:text-[#00F0FF] hover:border-[#00F0FF]/40 transition-colors"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#community"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('community');
                }}
                aria-label="Community contact section"
                className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#94A3B8] hover:text-[#00F0FF] hover:border-[#00F0FF]/40 transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <span>&copy; 2026 PULSE – THE LIVING CITY. MGI Challenge – 01.</span>
          <span className="font-mono-telemetry">Visakhapatnam, Andhra Pradesh, India</span>
        </div>
      </div>
    </footer>
  );
}
