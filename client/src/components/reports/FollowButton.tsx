import { Bell, BellOff } from 'lucide-react';
import { useState } from 'react';
import { useCommunityActions } from '../../hooks/useCommunityActions';

interface FollowButtonProps {
  reportId: string;
  authenticated: boolean;
  onRequireAuth?: () => void;
}

export function FollowButton({ reportId, authenticated, onRequireAuth }: FollowButtonProps) {
  const [following, setFollowing] = useState(false);
  const { toggleFollow, busy } = useCommunityActions();

  const handleClick = async () => {
    if (!authenticated) {
      onRequireAuth?.();
      return;
    }
    try {
      const res = await toggleFollow(reportId, following);
      setFollowing(res.following);
    } catch {
      // Handled by hook
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      aria-pressed={following}
      className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono-telemetry border transition-colors cursor-pointer ${
        following
          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-[#C4B5FD]'
          : 'bg-white/[0.05] border-white/15 text-[#94A3B8] hover:text-[#F8FAFC]'
      }`}
    >
      {following ? (
        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{following ? 'Following' : 'Follow'}</span>
    </button>
  );
}
