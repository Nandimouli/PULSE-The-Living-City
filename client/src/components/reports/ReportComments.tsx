import { useCallback, useEffect, useState } from 'react';
import { Flag, MessageSquare, Pencil, Send, Trash2 } from 'lucide-react';
import { useCommunityActions } from '../../hooks/useCommunityActions';
import { fetchReportComments, type ReportCommentItem } from '../../services/reportService';

interface ReportCommentsProps {
  reportId: string;
  currentUserId: string | null;
  onRequireAuth?: () => void;
}

export function ReportComments({ reportId, currentUserId, onRequireAuth }: ReportCommentsProps) {
  const [comments, setComments] = useState<ReportCommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { submitComment, editComment, removeComment, reportAbuse, busy } = useCommunityActions();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchReportComments(reportId);
      setComments(res.comments);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load comments.');
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) {
      onRequireAuth?.();
      return;
    }
    if (!draft.trim()) return;
    try {
      await submitComment(reportId, draft.trim());
      setDraft('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment.');
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editDraft.trim()) return;
    await editComment(reportId, commentId, editDraft.trim());
    setEditingId(null);
    await load();
  };

  const handleDelete = async (commentId: string) => {
    await removeComment(reportId, commentId);
    await load();
  };

  const handleFlag = async (commentId: string) => {
    if (!currentUserId) {
      onRequireAuth?.();
      return;
    }
    await reportAbuse(reportId, commentId, 'Flagged by community member for review');
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-mono-telemetry uppercase tracking-wider text-[#94A3B8]">
        <MessageSquare className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
        <span>Community Discussion ({comments.length})</span>
      </div>

      {error && <p className="text-xs text-[#FF4D6D]">{error}</p>}

      {loading ? (
        <p className="text-xs text-[#94A3B8]">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-[#94A3B8]">No comments yet. Start the discussion below.</p>
      ) : (
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {comments.map((c) => {
            const isOwner = currentUserId === c.user_id;
            return (
              <div
                key={c.id}
                className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-[#F8FAFC]">{c.author_name}</span>
                  <span className="font-mono-telemetry text-[#94A3B8]">
                    {new Date(c.created_at).toLocaleString()}
                  </span>
                </div>

                {editingId === c.id ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={1000}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="flex-1 rounded-lg bg-[#060913] border border-white/15 px-2.5 py-1 text-xs text-[#F8FAFC]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(c.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#00F0FF] text-[#060913] text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{c.comment}</p>
                )}

                <div className="flex items-center gap-3 pt-1 text-[11px] text-[#94A3B8]">
                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditDraft(c.comment);
                        }}
                        className="inline-flex items-center gap-1 hover:text-[#00F0FF] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="inline-flex items-center gap-1 hover:text-[#FF4D6D] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() => handleFlag(c.id)}
                      className="inline-flex items-center gap-1 hover:text-[#F59E0B] cursor-pointer"
                    >
                      <Flag className="w-3 h-3" aria-hidden="true" />
                      <span>{c.is_flagged ? 'Flagged' : 'Report'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          maxLength={1000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={currentUserId ? 'Add a constructive comment...' : 'Sign in to comment...'}
          className="flex-1 rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#00F0FF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          aria-label="Send comment"
          className="min-w-[40px] px-3.5 py-2 rounded-xl bg-[#00F0FF] text-[#060913] font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
