-- ============================================================================
-- PULSE – THE LIVING CITY: Phase 6 Smart Features & City Intelligence
-- ============================================================================

-- 1. City Health Score Snapshots (Experimental PULSE Metric)
CREATE TABLE IF NOT EXISTS public.city_health_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  neighborhood_id UUID REFERENCES public.neighborhoods(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
  confidence TEXT NOT NULL CHECK (confidence IN ('low', 'medium', 'high')),
  data_coverage NUMERIC(5,2) NOT NULL DEFAULT 0,
  indicators JSONB NOT NULL DEFAULT '{}'::jsonb,
  window_days INTEGER NOT NULL DEFAULT 30,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_city_health_scores_computed ON public.city_health_scores (computed_at DESC);

-- 2. Weather Observations Cache
CREATE TABLE IF NOT EXISTS public.weather_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city TEXT NOT NULL DEFAULT 'Visakhapatnam',
  source TEXT NOT NULL,
  temperature_c NUMERIC(5,2),
  feels_like_c NUMERIC(5,2),
  humidity INTEGER,
  wind_speed_kmh NUMERIC(5,2),
  condition TEXT,
  rain_probability INTEGER,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_weather_obs_observed ON public.weather_observations (observed_at DESC);

-- 3. Air Quality Observations Cache
CREATE TABLE IF NOT EXISTS public.air_quality_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city TEXT NOT NULL DEFAULT 'Visakhapatnam',
  source TEXT NOT NULL,
  aqi_standard TEXT NOT NULL DEFAULT 'US AQI',
  is_modeled BOOLEAN NOT NULL DEFAULT TRUE,
  aqi_value INTEGER,
  pm25 NUMERIC(6,2),
  pm10 NUMERIC(6,2),
  no2 NUMERIC(6,2),
  o3 NUMERIC(6,2),
  co NUMERIC(8,2),
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_aq_obs_observed ON public.air_quality_observations (observed_at DESC);

-- 4. City Snapshots (Time Machine Past Mode)
CREATE TABLE IF NOT EXISTS public.city_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_date DATE NOT NULL UNIQUE,
  total_public_reports INTEGER NOT NULL DEFAULT 0,
  resolved_reports INTEGER NOT NULL DEFAULT 0,
  avg_health_score NUMERIC(5,2),
  category_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Saved Future Scenarios (Private to authenticated user)
CREATE TABLE IF NOT EXISTS public.city_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  inputs JSONB NOT NULL,
  outcomes JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_city_scenarios_user ON public.city_scenarios (user_id, created_at DESC);

-- 6. AI Suggestions Log
CREATE TABLE IF NOT EXISTS public.ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  suggestion_type TEXT NOT NULL CHECK (suggestion_type IN ('categorize', 'improve_description', 'duplicates')),
  provider TEXT NOT NULL DEFAULT 'rule-based-fallback',
  input_summary TEXT,
  output_payload JSONB NOT NULL,
  accepted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Generated Insights
CREATE TABLE IF NOT EXISTS public.generated_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_key TEXT NOT NULL,
  headline TEXT NOT NULL,
  supporting_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  comparison_period TEXT NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE public.city_health_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.air_quality_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.city_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public intelligence metrics readable" ON public.city_health_scores FOR SELECT USING (true);
CREATE POLICY "Public weather readable" ON public.weather_observations FOR SELECT USING (true);
CREATE POLICY "Public air quality readable" ON public.air_quality_observations FOR SELECT USING (true);
CREATE POLICY "Public snapshots readable" ON public.city_snapshots FOR SELECT USING (true);
CREATE POLICY "Public insights readable" ON public.generated_insights FOR SELECT USING (true);

CREATE POLICY "Users manage own scenarios" ON public.city_scenarios
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own ai suggestions" ON public.ai_suggestions
  FOR SELECT USING (auth.uid() = user_id OR public.is_staff());
