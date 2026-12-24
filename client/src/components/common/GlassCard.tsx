import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AccentTone } from '../../types/pulse';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  tone?: AccentTone;
  interactive?: boolean;
}

const toneHoverBorder: Record<AccentTone, string> = {
  cyan: 'hover:border-[#00F0FF]/40',
  violet: 'hover:border-[#8B5CF6]/40',
  green: 'hover:border-[#10B981]/40',
  coral: 'hover:border-[#FF4D6D]/40',
  amber: 'hover:border-[#F59E0B]/40',
};

export function GlassCard({
  children,
  className = '',
  tone = 'cyan',
  interactive = true,
}: GlassCardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={
        interactive && !shouldReduceMotion
          ? { y: -4, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }
          : undefined
      }
      className={`glass-surface rounded-2xl ${
        interactive ? `glass-surface-hover ${toneHoverBorder[tone]}` : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
