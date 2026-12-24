export type SourceKind =
  | 'live'
  | 'historical'
  | 'modeled'
  | 'simulated'
  | 'fallback'
  | 'unavailable';

const STYLE_MAP: Record<SourceKind, { label: string; classes: string }> = {
  live: {
    label: 'Live DB',
    classes: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35',
  },
  historical: {
    label: 'Historical',
    classes: 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/35',
  },
  modeled: {
    label: 'Modeled Estimate',
    classes: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/35',
  },
  simulated: {
    label: 'What-If Simulation',
    classes: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
  },
  fallback: {
    label: 'Rule-Based Fallback',
    classes: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
  },
  unavailable: {
    label: 'Unavailable',
    classes: 'bg-white/10 text-[#94A3B8] border-white/15',
  },
};

export function DataSourceIndicator({
  kind,
  customLabel,
}: {
  kind: SourceKind;
  customLabel?: string;
}) {
  const meta = STYLE_MAP[kind];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono-telemetry text-[10px] uppercase tracking-wider ${meta.classes}`}
    >
      {customLabel ?? meta.label}
    </span>
  );
}
