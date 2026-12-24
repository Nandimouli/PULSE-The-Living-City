import { MapPin, Search, X } from 'lucide-react';
import type { PilotNeighborhood } from '../../types/pulse';

interface NeighborhoodSelectorProps {
  neighborhoods: PilotNeighborhood[];
  selectedId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: string | null) => void;
}

export function NeighborhoodSelector({
  neighborhoods,
  selectedId,
  searchQuery,
  onSearchChange,
  onSelect,
}: NeighborhoodSelectorProps) {
  const filtered = neighborhoods.filter(
    (n) =>
      n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.zoneLabel.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-telemetry text-xs uppercase tracking-wider text-[#94A3B8]">
          Pilot Areas (Vizag)
        </span>
        {selectedId && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="inline-flex items-center gap-1 text-[11px] font-mono-telemetry text-[#00F0FF] hover:underline cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            <span>Clear selection</span>
          </button>
        )}
      </div>

      {/* Search input */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search pilot area (e.g., RK Beach)..."
          aria-label="Search pilot neighborhood"
          className="w-full rounded-xl bg-[#060913]/75 border border-white/15 pl-9 pr-8 py-2 text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#00F0FF] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear neighborhood search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilot neighborhoods">
        {filtered.length === 0 ? (
          <p className="text-xs text-[#94A3B8] py-1">No matching pilot area found.</p>
        ) : (
          filtered.map((area) => {
            const isSelected = area.id === selectedId;
            return (
              <button
                key={area.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelect(isSelected ? null : area.id)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#00F0FF] text-[#060913] font-semibold shadow-[0_0_16px_rgba(0,240,255,0.28)]'
                    : 'bg-white/[0.05] text-[#94A3B8] border border-white/10 hover:text-[#F8FAFC] hover:border-white/25'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{area.name}</span>
              </button>
            );
          })
        )}
      </div>

      <p className="text-[11px] text-[#94A3B8]/80 leading-relaxed">
        Initial pilot exploration zones only—not official municipal administrative boundaries.
      </p>
    </div>
  );
}
