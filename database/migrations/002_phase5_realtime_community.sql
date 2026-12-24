-- ============================================================================
-- PULSE – THE LIVING CITY: Phase 5 Real-Time Community Platform Migration
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('moderator', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 1. Extend report_comments for editing & moderation flagging
ALTER TABLE public.report_comments
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS is_flagged BOOLEAN NOT NULL DEFAULT FALSE;

DROP TRIGGER IF EXISTS trg_report_comments_updated_at ON public.report_comments;
CREATE TRIGGER trg_report_comments_updated_at
  BEFORE UPDATE ON public.report_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Allow authors to update/delete their own comments
CREATE POLICY "Authors update own comments" ON public.report_comments
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authors or staff delete comments" ON public.report_comments
  FOR DELETE USING (auth.uid() = user_id OR public.is_staff());

-- 2. Comment abuse reports table
CREATE TABLE IF NOT EXISTS public.comment_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id UUID NOT NULL REFERENCES public.report_comments(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 300),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_comment_flag_user UNIQUE (comment_id, reporter_id)
);

ALTER TABLE public.comment_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users flag comments" ON public.comment_flags
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Staff read comment flags" ON public.comment_flags
  FOR SELECT USING (public.is_staff());

-- 3. Tracking code lookup index
CREATE INDEX IF NOT EXISTS idx_civic_reports_report_code ON public.civic_reports (report_code);

-- 4. Ensure Realtime publication includes confirmations & comments
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.report_confirmations;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.report_comments;
  END IF;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
