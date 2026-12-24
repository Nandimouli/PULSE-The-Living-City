import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ImpactPassport } from '../profile/ImpactPassport';
import { PulseButton } from './PulseButton';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { user, isConfigured, login, register, logout, error } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        const res = await register(email, password, fullName);
        if (res.needsEmailConfirmation) {
          setAuthSuccess(
            'Account created! Check your email to confirm, or turn OFF "Confirm email" in Supabase Auth → Providers → Email for instant login.'
          );
        }
      }
      setPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.toLowerCase().includes('rate limit')) {
        setAuthError(
          'Supabase email rate limit reached (2 emails/hour on default SMTP). Turn OFF "Confirm email" in Supabase → Authentication → Providers → Email, or wait a few minutes.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#060913]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Citizen Profile & Impact Passport"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface w-full max-w-lg rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl my-8 space-y-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#00F0FF]/15 border border-[#00F0FF]/35 flex items-center justify-center">
                  <User className="w-6 h-6 text-[#00F0FF]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {user ? user.fullName : 'Citizen Account & Passport'}
                  </h3>
                  <p className="text-xs font-mono-telemetry text-[#94A3B8]">
                    {user ? `${user.email} · Role: ${user.role}` : 'Supabase Authentication'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile modal"
                className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {!isConfigured ? (
              <div className="rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-4 text-xs text-[#F8FAFC] space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                  Supabase Credentials Required
                </p>
                <p className="text-[#94A3B8]">
                  Configure <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code> in <code>client/.env</code> to enable live
                  citizen sign-in, report submission, and private Impact Passports.
                </p>
              </div>
            ) : user ? (
              <>
                <ImpactPassport authenticated />
                <div className="pt-2 flex justify-between items-center border-t border-white/10">
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-telemetry text-[#FF4D6D] hover:underline cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                  <PulseButton variant="secondary" size="sm" onClick={onClose}>
                    Close
                  </PulseButton>
                </div>
              </>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                      mode === 'login'
                        ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                        : 'bg-white/[0.05] text-[#94A3B8]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                      mode === 'register'
                        ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                        : 'bg-white/[0.05] text-[#94A3B8]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {(authError || error) && (
                  <p role="alert" className="text-xs text-[#FF4D6D]">
                    {authError || error}
                  </p>
                )}

                {authSuccess && (
                  <p role="status" className="text-xs text-[#10B981]">
                    {authSuccess}
                  </p>
                )}

                {mode === 'register' && (
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                )}

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                />

                <div className="flex justify-end gap-3 pt-1">
                  <PulseButton type="submit" variant="primary" size="sm" disabled={submitting}>
                    {submitting
                      ? 'Please wait...'
                      : mode === 'login'
                        ? 'Sign In'
                        : 'Register'}
                  </PulseButton>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
