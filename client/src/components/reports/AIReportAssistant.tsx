import { useState } from 'react';
import { AlertTriangle, Check, Sparkles } from 'lucide-react';
import {
  aiCategorizeReport,
  aiFindDuplicates,
  aiImproveDescription,
} from '../../services/intelligenceService';
import type { IssueCategory } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';

interface AIReportAssistantProps {
  title: string;
  description: string;
  category: IssueCategory;
  latitude: number;
  longitude: number;
  onApplyCategory: (cat: IssueCategory) => void;
  onApplyText: (title: string, description: string) => void;
}

export function AIReportAssistant({
  title,
  description,
  category,
  latitude,
  longitude,
  onApplyCategory,
  onApplyText,
}: AIReportAssistantProps) {
  const [busy, setBusy] = useState(false);
  const [catSuggestion, setCatSuggestion] = useState<{
    suggestedCategory: IssueCategory;
    note: string;
  } | null>(null);
  const [textSuggestion, setTextSuggestion] = useState<{
    suggestedTitle: string;
    suggestedDescription: string;
    note: string;
  } | null>(null);
  const [duplicates, setDuplicates] = useState<
    { id: string; report_code: string; title: string; distance_meters: number }[]
  >([]);
  const [dupNote, setDupNote] = useState<string | null>(null);

  const handleSuggestCategory = async () => {
    if (title.trim().length < 3) return;
    setBusy(true);
    try {
      const res = await aiCategorizeReport(title, description);
      setCatSuggestion({ suggestedCategory: res.suggestedCategory, note: res.note });
    } finally {
      setBusy(false);
    }
  };

  const handleImproveText = async () => {
    if (title.trim().length < 3) return;
    setBusy(true);
    try {
      const res = await aiImproveDescription(title, description);
      setTextSuggestion({
        suggestedTitle: res.suggestedTitle,
        suggestedDescription: res.suggestedDescription,
        note: res.note,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCheckDuplicates = async () => {
    setBusy(true);
    try {
      const res = await aiFindDuplicates({ latitude, longitude, category, title });
      setDuplicates(res.duplicates);
      setDupNote(res.note);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD]">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Optional Smart Assistant
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={busy || title.trim().length < 3}
            onClick={handleSuggestCategory}
            className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-[#F8FAFC] hover:bg-white/15 disabled:opacity-50 cursor-pointer"
          >
            Suggest Category
          </button>
          <button
            type="button"
            disabled={busy || title.trim().length < 3}
            onClick={handleImproveText}
            className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-[#F8FAFC] hover:bg-white/15 disabled:opacity-50 cursor-pointer"
          >
            Improve Clarity
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleCheckDuplicates}
            className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-[#F8FAFC] hover:bg-white/15 disabled:opacity-50 cursor-pointer"
          >
            Check Duplicates
          </button>
        </div>
      </div>

      {catSuggestion && (
        <div className="rounded-lg bg-[#060913]/80 p-2.5 text-xs flex items-center justify-between gap-2">
          <div>
            <p className="text-[#F8FAFC]">
              Suggested:{' '}
              <strong className="text-[#00F0FF]">
                {ISSUE_CATEGORY_META[catSuggestion.suggestedCategory]?.label}
              </strong>
            </p>
            <p className="text-[10px] text-[#94A3B8]">{catSuggestion.note}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onApplyCategory(catSuggestion.suggestedCategory);
              setCatSuggestion(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00F0FF] text-[#060913] font-semibold text-[11px] cursor-pointer shrink-0"
          >
            <Check className="w-3 h-3" aria-hidden="true" />
            Apply
          </button>
        </div>
      )}

      {textSuggestion && (
        <div className="rounded-lg bg-[#060913]/80 p-2.5 text-xs space-y-1.5">
          <p className="text-[#F8FAFC] font-medium">{textSuggestion.suggestedTitle}</p>
          <p className="text-[#94A3B8]">{textSuggestion.suggestedDescription}</p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[10px] text-[#94A3B8]">{textSuggestion.note}</span>
            <button
              type="button"
              onClick={() => {
                onApplyText(textSuggestion.suggestedTitle, textSuggestion.suggestedDescription);
                setTextSuggestion(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00F0FF] text-[#060913] font-semibold text-[11px] cursor-pointer shrink-0"
            >
              <Check className="w-3 h-3" aria-hidden="true" />
              Accept
            </button>
          </div>
        </div>
      )}

      {dupNote && (
        <div className="rounded-lg bg-[#060913]/80 p-2.5 text-xs space-y-1">
          {duplicates.length === 0 ? (
            <p className="text-[#10B981]">No nearby duplicate reports found. ({dupNote})</p>
          ) : (
            <>
              <p className="text-[#F59E0B] inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                {duplicates.length} similar nearby report(s) found:
              </p>
              <ul className="space-y-1">
                {duplicates.map((d) => (
                  <li key={d.id} className="text-[11px] text-[#94A3B8]">
                    {d.report_code}: {d.title} ({d.distance_meters}m away)
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
