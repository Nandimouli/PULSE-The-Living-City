import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface PulseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'coral';
  size?: 'sm' | 'md' | 'lg';
}

export function PulseButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: PulseButtonProps) {
  const shouldReduceMotion = useReducedMotion();

  const variantClasses = {
    primary:
      'bg-[#00F0FF] text-[#060913] font-semibold shadow-[0_0_24px_rgba(0,240,255,0.28)] hover:bg-[#33F3FF]',
    secondary:
      'bg-white/[0.06] text-[#F8FAFC] border border-white/15 hover:border-[#00F0FF]/50 hover:bg-white/[0.1]',
    ghost: 'bg-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]',
    coral:
      'bg-[#FF4D6D]/15 text-[#FF4D6D] border border-[#FF4D6D]/40 hover:bg-[#FF4D6D]/25',
  };

  const sizeClasses = {
    sm: 'min-h-[40px] px-4 py-2 text-sm',
    md: 'min-h-[44px] px-6 py-2.5 text-sm sm:text-base',
    lg: 'min-h-[48px] px-7 py-3 text-base',
  };

  return (
    <motion.button
      whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
