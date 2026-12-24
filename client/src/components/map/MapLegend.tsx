import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import type { IssueCategory } from '../../types/pulse';

export function MapLegend() {
  const categories = Object.keys(ISSUE_CATEGORY_META) as IssueCategory[];

  return (
    <div className="rounded-xl bg-[#060913]/80 border border-white/10 p-3">
      <p className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8] mb-2">
        Legend (Demo Categories)
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-3 gap-y-1.5">
        {categories.map((cat) => {
          const meta = ISSUE_CATEGORY_META[cat];
          return (
            <div key={cat} className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              <span className="truncate">{meta.shortLabel}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
