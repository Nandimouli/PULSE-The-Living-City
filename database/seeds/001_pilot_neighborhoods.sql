-- ============================================================================
-- PULSE – THE LIVING CITY: Pilot Visakhapatnam Neighborhoods Seed
-- NOTE: Pilot exploration zones only (circular buffer around verified coordinates),
-- NOT official municipal administrative boundaries.
-- ============================================================================

INSERT INTO public.neighborhoods (slug, name, description, city, center_location, boundary)
VALUES
  (
    'rk-beach',
    'RK Beach',
    'High-footfall coastal promenade tracked for public lighting, coastal sanitation, and pedestrian safety.',
    'Visakhapatnam',
    ST_SetSRID(ST_MakePoint(83.3237, 17.7143), 4326)::geography,
    ST_Buffer(ST_SetSRID(ST_MakePoint(83.3237, 17.7143), 4326)::geography, 950)::geography
  ),
  (
    'mvp-colony',
    'MVP Colony',
    'Dense residential neighborhood with active community reporting around drainage, roads, and street lighting.',
    'Visakhapatnam',
    ST_SetSRID(ST_MakePoint(83.3344, 17.7413), 4326)::geography,
    ST_Buffer(ST_SetSRID(ST_MakePoint(83.3344, 17.7413), 4326)::geography, 1100)::geography
  ),
  (
    'dwaraka-nagar',
    'Dwaraka Nagar',
    'Central transit and commercial district monitored for traffic flow, pedestrian crossings, and infrastructure.',
    'Visakhapatnam',
    ST_SetSRID(ST_MakePoint(83.3075, 17.7294), 4326)::geography,
    ST_Buffer(ST_SetSRID(ST_MakePoint(83.3075, 17.7294), 4326)::geography, 950)::geography
  ),
  (
    'gajuwaka',
    'Gajuwaka',
    'Major southern transit and industrial belt prioritized for air-quality awareness, road surface, and traffic alerts.',
    'Visakhapatnam',
    ST_SetSRID(ST_MakePoint(83.2096, 17.6905), 4326)::geography,
    ST_Buffer(ST_SetSRID(ST_MakePoint(83.2096, 17.6905), 4326)::geography, 1400)::geography
  ),
  (
    'beach-road',
    'Beach Road',
    'Waterfront arterial stretch between RK Beach and Rushikonda corridor tracked for coastal environment and lighting.',
    'Visakhapatnam',
    ST_SetSRID(ST_MakePoint(83.3315, 17.7240), 4326)::geography,
    ST_Buffer(ST_SetSRID(ST_MakePoint(83.3315, 17.7240), 4326)::geography, 1000)::geography
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  center_location = EXCLUDED.center_location,
  boundary = EXCLUDED.boundary;
