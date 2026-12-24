import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { User, X } from 'lucide-react';
import { NAV_ITEMS } from '../../utils/demoData';

interface MobileMenuProps {
  open: boolean;
  activeSection: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onOpenProfile: () => void;
}

export function MobileMenu({
  open,
  activeSection,
  onClose,
  onNavigate,
  onOpenProfile,
}: MobileMenuProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
          className="fixed inset-0 z-50 lg:hidden bg-[#060913]/85 backdrop-blur-xl flex flex-col p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00F0FF]" />
              <span className="font-display font-bold tracking-[0.14em] text-lg text-[#F8FAFC]">
                PULSE
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/15 flex items-center justify-center text-[#F8FAFC] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="mt-8 flex-1 flex flex-col gap-2" aria-label="Mobile links">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className={`w-full text-left px-5 py-3.5 rounded-2xl font-display text-lg font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/30'
                      : 'text-[#F8FAFC] hover:bg-white/[0.06]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfile();
              }}
              className="w-full min-h-[48px] rounded-full bg-[#00F0FF] text-[#060913] font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>Profile Preview</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
