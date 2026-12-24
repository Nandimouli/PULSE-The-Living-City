import { useCallback, useState } from 'react';
import {
  addReportComment,
  confirmCivicReport,
  deleteReportComment,
  flagReportComment,
  followCivicReport,
  unconfirmCivicReport,
  unfollowCivicReport,
  updateReportComment,
} from '../services/reportService';

export function useCommunityActions() {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const toggleConfirm = useCallback(async (reportId: string, currentlyConfirmed: boolean) => {
    setBusy(true);
    setActionError(null);
    try {
      return currentlyConfirmed
        ? await unconfirmCivicReport(reportId)
        : await confirmCivicReport(reportId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Confirmation failed.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const toggleFollow = useCallback(async (reportId: string, currentlyFollowing: boolean) => {
    setBusy(true);
    setActionError(null);
    try {
      return currentlyFollowing
        ? await unfollowCivicReport(reportId)
        : await followCivicReport(reportId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Follow action failed.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const submitComment = useCallback(async (reportId: string, comment: string) => {
    setBusy(true);
    setActionError(null);
    try {
      return await addReportComment(reportId, comment);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to post comment.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const editComment = useCallback(async (reportId: string, commentId: string, comment: string) => {
    setBusy(true);
    setActionError(null);
    try {
      return await updateReportComment(reportId, commentId, comment);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update comment.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const removeComment = useCallback(async (reportId: string, commentId: string) => {
    setBusy(true);
    setActionError(null);
    try {
      return await deleteReportComment(reportId, commentId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete comment.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  const reportAbuse = useCallback(async (reportId: string, commentId: string, reason: string) => {
    setBusy(true);
    setActionError(null);
    try {
      return await flagReportComment(reportId, commentId, reason);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to flag comment.';
      setActionError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    busy,
    actionError,
    toggleConfirm,
    toggleFollow,
    submitComment,
    editComment,
    removeComment,
    reportAbuse,
  };
}
