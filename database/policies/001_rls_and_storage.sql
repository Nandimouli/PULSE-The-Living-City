-- ============================================================================
-- PULSE – THE LIVING CITY: Row Level Security (RLS) & Storage Policies
-- ============================================================================

-- Helper: Check if current authenticated user is moderator or admin
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('moderator', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neighborhoods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.civic_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_confirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Public profiles display names readable" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users update own non-role profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- NEIGHBORHOODS
CREATE POLICY "Neighborhoods publicly readable" ON public.neighborhoods
  FOR SELECT USING (true);

-- CIVIC REPORTS
CREATE POLICY "Public or own or staff reports readable" ON public.civic_reports
  FOR SELECT USING (
    visibility = 'public'
    OR auth.uid() = user_id
    OR public.is_staff()
  );

CREATE POLICY "Authenticated citizens insert own reports" ON public.civic_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'Submitted');

CREATE POLICY "Citizens edit own submitted reports or staff" ON public.civic_reports
  FOR UPDATE USING (
    (auth.uid() = user_id AND status = 'Submitted')
    OR public.is_staff()
  );

-- REPORT MEDIA
CREATE POLICY "Approved media or owner or staff readable" ON public.report_media
  FOR SELECT USING (
    is_approved = TRUE
    OR EXISTS (
      SELECT 1 FROM public.civic_reports r
      WHERE r.id = report_id AND (r.user_id = auth.uid() OR public.is_staff())
    )
  );

-- REPORT EVENTS
CREATE POLICY "Events readable for visible reports" ON public.report_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.civic_reports r
      WHERE r.id = report_id AND (r.visibility = 'public' OR r.user_id = auth.uid() OR public.is_staff())
    )
  );

-- CONFIRMATIONS, COMMENTS, FOLLOWS
CREATE POLICY "Confirmations readable" ON public.report_confirmations FOR SELECT USING (true);
CREATE POLICY "Users manage own confirmations" ON public.report_confirmations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Comments readable on visible reports" ON public.report_comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.civic_reports r
      WHERE r.id = report_id AND (r.visibility = 'public' OR r.user_id = auth.uid() OR public.is_staff())
    )
  );
CREATE POLICY "Authenticated users insert own comments" ON public.report_comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own follows" ON public.report_follows
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- NOTIFICATIONS
CREATE POLICY "Users read and update own notifications" ON public.notifications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================================
-- Private bucket for unreviewed media; approved media served via signed URLs or public-approved bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'report-media',
  'report-media',
  FALSE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users upload own report media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'report-media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Owners and staff read private report media" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'report-media'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_staff())
  );
