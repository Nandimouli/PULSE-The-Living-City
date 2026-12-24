import { query } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listNeighborhoods() {
  const result = await query(
    `SELECT
       id,
       slug,
       name,
       description,
       city,
       ST_Y(center_location::geometry) AS latitude,
       ST_X(center_location::geometry) AS longitude,
       ST_AsGeoJSON(boundary::geometry)::json AS boundary_geojson,
       created_at
     FROM public.neighborhoods
     ORDER BY name ASC`
  );
  return result.rows;
}

export async function getNeighborhoodById(id: string) {
  const result = await query(
    `SELECT
       id,
       slug,
       name,
       description,
       city,
       ST_Y(center_location::geometry) AS latitude,
       ST_X(center_location::geometry) AS longitude,
       ST_AsGeoJSON(boundary::geometry)::json AS boundary_geojson,
       created_at
     FROM public.neighborhoods
     WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'NEIGHBORHOOD_NOT_FOUND', 'Neighborhood not found.');
  }
  return result.rows[0];
}

export async function getNeighborhoodReports(neighborhoodId: string) {
  await getNeighborhoodById(neighborhoodId);

  const result = await query(
    `SELECT
       r.id,
       r.report_code,
       r.title,
       r.description,
       r.category,
       r.status,
       r.priority,
       r.latitude,
       r.longitude,
       r.created_at,
       COUNT(DISTINCT c.id)::int AS confirmation_count
     FROM public.civic_reports r
     LEFT JOIN public.report_confirmations c ON c.report_id = r.id
     WHERE r.visibility = 'public'
       AND (
         r.neighborhood_id = $1
         OR EXISTS (
           SELECT 1 FROM public.neighborhoods n
           WHERE n.id = $1 AND n.boundary IS NOT NULL AND ST_Covers(n.boundary, r.location)
         )
       )
     GROUP BY r.id
     ORDER BY r.created_at DESC`,
    [neighborhoodId]
  );

  return result.rows;
}
