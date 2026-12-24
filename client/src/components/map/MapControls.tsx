import { Filter, RotateCcw } from 'lucide-react';
import type { IssueCategory, IssueStatus } from '../../types/pulse';
import { ISSUE_CATEGORY_META, ISSUE_STATUS_META } from '../../utils/geoDemoData';

interface MapControlsProps {
  selectedCategories: IssueCategory[];
  selectedStatuses: IssueStatus[];
  onToggleCategory: (category: IssueCategory) => void;
  onToggleStatus: (status: IssueStatus) => void;
  onClearFilters: () => void;
  totalMatching: number;
  totalAvailable: number;
}

const ALL_CATEGORIES = Object.keys(ISSUE_CATEGORY_META) as IssueCategory[];
const ALL_STATUSES = Object.keys(ISSUE_STATUS_META) as IssueStatus[];

export function MapControls({
  selectedCategories,
  selectedStatuses,
  onToggleCategory,
  onToggleStatus,
  onClearFilters,
  totalMatching,
  totalAvailable,
}: MapControlsProps) {
  const hasActiveFilters = selectedCategories.length > 0 || selectedStatuses.length > 0;

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono-telemetry uppercase tracking-wider text-[#94A3B8]">
          <Filter className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
          <span>
            Demo Markers ({totalMatching}/{totalAvailable})
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 text-[11px] font-mono-telemetry text-[#FF4D6D] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <span className="block text-[11px] font-mono-telemetry text-[#94A3B8] mb-1.5">
          Categories
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => {
            const meta = ISSUE_CATEGORY_META[cat];
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleCategory(cat)}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-white/15 text-[#F8FAFC] border-[#00F0FF]/60'
                    : 'bg-white/[0.04] text-[#94A3B8] border-white/10 hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Statuses */}
      <div>
        <span className="block text-[11px] font-mono-telemetry text-[#94A3B8] mb-1.5">
          Status
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((status) => {
            const meta = ISSUE_STATUS_META[status];
            const active = selectedStatuses.includes(status);
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleStatus(status)}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-white/15 text-[#F8FAFC] border-[#8B5CF6]/60'
                    : 'bg-white/[0.04] text-[#94A3B8] border-white/10 hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
