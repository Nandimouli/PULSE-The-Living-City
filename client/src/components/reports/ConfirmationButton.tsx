import { ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { useCommunityActions } from '../../hooks/useCommunityActions';

interface ConfirmationButtonProps {
  reportId: string;
  initialCount: number;
  authenticated: boolean;
  onRequireAuth?: () => void;
  onUpdated?: (count: number) => void;
}

export function ConfirmationButton({
  reportId,
  initialCount,
  authenticated,
  onRequireAuth,
  onUpdated,
}: ConfirmationButtonProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [count, setCount] = useState(initialCount);
  const { toggleConfirm, busy } = useCommunityActions();

  const handleClick = async () => {
    if (!authenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      const res = await toggleConfirm(reportId, confirmed);
      setConfirmed(res.confirmed);
      setCount(res.confirmationCount);
      onUpdated?.(res.confirmationCount);
    } catch {
      // Error handled in hook state
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      aria-pressed={confirmed}
      className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono-telemetry border transition-colors cursor-pointer ${
        confirmed
          ? 'bg-[#00F0FF]/15 border-[#00F0FF]/50 text-[#00F0FF]'
          : 'bg-white/[0.05] border-white/15 text-[#F8FAFC] hover:border-[#00F0FF]/40'
      }`}
    >
      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{confirmed ? 'Confirmed' : 'Confirm'}</span>
      <span className="px-1.5 py-0.5 rounded-full bg-white/10">{count}</span>
    </button>
  );
}
