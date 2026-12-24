-- ============================================================================
-- PULSE – THE LIVING CITY: Phase 7 Admin Control Room & Departments
-- ============================================================================

-- 1. Municipal-Domain Departments (for internal report routing)
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.departments (slug, name, description)
VALUES
  ('roads-transport', 'Roads and Transport', 'Potholes, asphalt resurfacing, and road safety corridors.'),
  ('sanitation', 'Sanitation', 'Solid waste collection, bin overflow, and public cleanliness.'),
  ('water-supply', 'Water Supply', 'Pipeline leaks, supply interruptions, and water quality issues.'),
  ('electricity', 'Electricity', 'Power line faults and public electrical hazards.'),
  ('public-safety', 'Public Safety', 'Pedestrian crossings, signage, and hazard mitigation.'),
  ('parks-environment', 'Parks and Environment', 'Green cover, coastal erosion, and air/noise concerns.'),
  ('drainage', 'Drainage', 'Stormwater grates, monsoon drains, and waterlogging.'),
  ('street-lighting', 'Street Lighting', 'LED pole outages and corridor illumination.')
ON CONFLICT (slug) DO NOTHING;

-- 2. Extend civic_reports with department_id and admin_remarks
ALTER TABLE public.civic_reports
  ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS admin_remarks TEXT;

CREATE INDEX IF NOT EXISTS idx_civic_reports_department_id ON public.civic_reports (department_id);
CREATE INDEX IF NOT EXISTS idx_civic_reports_priority ON public.civic_reports (priority);

-- 3. City-Wide / Neighborhood Announcements
CREATE TABLE IF NOT EXISTS public.city_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  neighborhood_id UUID REFERENCES public.neighborhoods(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 5 AND 1000),
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Departments publicly readable" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Announcements publicly readable" ON public.city_announcements FOR SELECT USING (true);
CREATE POLICY "Staff manage announcements" ON public.city_announcements
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());
