import { useRealtime } from '../../context/RealtimeContext';

export function RealtimeConnectionStatus() {
  const { status } = useRealtime();

  const meta =
    status === 'live'
      ? { label: 'Live', dot: 'bg-[#10B981]', pill: 'text-[#10B981] border-[#10B981]/30 bg-[#10B981]/10' }
      : status === 'reconnecting'
        ? {
            label: 'Reconnecting',
            dot: 'bg-[#F59E0B] animate-pulse',
            pill: 'text-[#F59E0B] border-[#F59E0B]/30 bg-[#F59E0B]/10',
          }
        : {
            label: 'Offline',
            dot: 'bg-[#94A3B8]',
            pill: 'text-[#94A3B8] border-white/15 bg-white/[0.05]',
          };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono-telemetry text-[11px] ${meta.pill}`}
      title={`Realtime status: ${meta.label}`}
    >
      <span className={`w-2 h-2 rounded-full ${meta.dot}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
