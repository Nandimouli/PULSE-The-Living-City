import { query } from '../config/database.js';
import { env } from '../config/environment.js';
import {
  getVizagAirQuality,
  getVizagWeather,
} from './environmentService.js';

export interface AssistantLocationLink {
  id: string;
  name: string;
  neighborhoodId: string;
  lat: number;
  lng: number;
  reportId?: string;
}

export interface AssistantReportRef {
  id: string;
  reportCode: string;
  title: string;
  status: string;
  category: string;
  neighborhoodName: string;
}

export interface AssistantResponse {
  answer: string;
  provider: 'openai-grounded' | 'deterministic-rule-based';
  databaseConnected: boolean;
  sources: { label: string; kind: 'database' | 'open-meteo' | 'auth' }[];
  locations: AssistantLocationLink[];
  reports: AssistantReportRef[];
  recommendations: string[];
  suggestedFollowUps: string[];
  lastUpdated: string;
}

const PILOT_ZONES = [
  { slug: 'rk-beach', name: 'RK Beach', lat: 17.7143, lng: 83.3237 },
  { slug: 'mvp-colony', name: 'MVP Colony', lat: 17.7413, lng: 83.3344 },
  { slug: 'dwaraka-nagar', name: 'Dwaraka Nagar', lat: 17.7294, lng: 83.3075 },
  { slug: 'gajuwaka', name: 'Gajuwaka', lat: 17.6905, lng: 83.2096 },
  { slug: 'beach-road', name: 'Beach Road', lat: 17.724, lng: 83.3315 },
];

async function tryOpenAiGrounding(userQuery: string, deterministicDraft: string): Promise<string | null> {
  if (!env.isAiConfigured || !env.OPENAI_API_KEY) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'You are PULSE AI City Assistant for Visakhapatnam. Rewrite the grounded facts concisely and clearly for a citizen. NEVER invent numbers, reports, or statistics not present in the provided facts.',
          },
          {
            role: 'user',
            content: `User Question: ${userQuery}\n\nVerified Facts:\n${deterministicDraft}`,
          },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    const text = String(data.choices?.[0]?.message?.content ?? '').trim();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

export async function answerCityQuestion(
  rawQuery: string,
  userId?: string
): Promise<AssistantResponse> {
  const q = rawQuery.toLowerCase();
  const nowIso = new Date().toISOString();
  const sources: AssistantResponse['sources'] = [];
  const locations: AssistantLocationLink[] = [];
  const reportRefs: AssistantReportRef[] = [];
  const recommendations: string[] = [];

  let dbConnected = env.isDatabaseConfigured;
  let draftAnswer = '';

  // 1. Authorized Complaint / Report Status Lookup
  const codeMatch = rawQuery.match(/PULSE-\d{8}-[A-Z0-9]{4,8}/i);
  if (q.includes('my complaint') || q.includes('my report') || q.includes('my issue') || codeMatch) {
    if (!dbConnected) {
      draftAnswer =
        'The civic database is currently unavailable in this environment, so I cannot look up complaint statuses right now.';
    } else if (codeMatch) {
      try {
        const res = await query<{
          id: string;
          report_code: string;
          title: string;
          status: string;
          category: string;
          visibility: string;
          user_id: string;
          neighborhood_name: string | null;
          lat: number;
          lng: number;
        }>(
          `SELECT r.id, r.report_code, r.title, r.status, r.category, r.visibility, r.user_id,
                  n.name AS neighborhood_name,
                  ST_Y(r.location::geometry) AS lat,
                  ST_X(r.location::geometry) AS lng
           FROM public.civic_reports r
           LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
           WHERE UPPER(r.report_code) = UPPER($1)
           LIMIT 1`,
          [codeMatch[0]]
        );
        sources.push({ label: 'PostgreSQL Civic Reports', kind: 'database' });
        const row = res.rows[0];
        if (!row) {
          draftAnswer = `No report found matching tracking code ${codeMatch[0].toUpperCase()}.`;
        } else if (row.visibility !== 'public' && row.user_id !== userId) {
          draftAnswer = `Report ${row.report_code} is private while awaiting moderation. Sign in as the report owner to view its status.`;
        } else {
          draftAnswer = `Report ${row.report_code} ("${row.title}") is currently "${row.status.replace('_', ' ')}" in ${row.neighborhood_name ?? 'Visakhapatnam'}.`;
          reportRefs.push({
            id: row.id,
            reportCode: row.report_code,
            title: row.title,
            status: row.status,
            category: row.category,
            neighborhoodName: row.neighborhood_name ?? 'Visakhapatnam',
          });
          locations.push({
            id: row.id,
            name: row.neighborhood_name ?? 'Report Location',
            neighborhoodId: (row.neighborhood_name ?? 'rk-beach').toLowerCase().replace(/\s+/g, '-'),
            lat: Number(row.lat),
            lng: Number(row.lng),
            reportId: row.id,
          });
        }
      } catch {
        dbConnected = false;
        draftAnswer = 'Unable to query report status because the database connection failed.';
      }
    } else if (!userId) {
      sources.push({ label: 'Supabase Auth Check', kind: 'auth' });
      draftAnswer =
        'Please sign in via Profile to view your private complaint statuses, or include your tracking code (e.g., PULSE-20261224-XXXXXX).';
    } else {
      try {
        const res = await query<{
          id: string;
          report_code: string;
          title: string;
          status: string;
          category: string;
          neighborhood_name: string | null;
          lat: number;
          lng: number;
        }>(
          `SELECT r.id, r.report_code, r.title, r.status, r.category,
                  n.name AS neighborhood_name,
                  ST_Y(r.location::geometry) AS lat,
                  ST_X(r.location::geometry) AS lng
           FROM public.civic_reports r
           LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
           WHERE r.user_id = $1
           ORDER BY r.created_at DESC
           LIMIT 3`,
          [userId]
        );
        sources.push({ label: 'PostgreSQL User Reports (Authorized)', kind: 'database' });
        if (res.rows.length === 0) {
          draftAnswer = 'You have not submitted any civic reports yet. Use Snap & Report to submit your first issue.';
        } else {
          const summary = res.rows
            .map((r) => `${r.report_code}: "${r.title}" (${r.status.replace('_', ' ')})`)
            .join('; ');
          draftAnswer = `Here are your latest submitted reports: ${summary}.`;
          res.rows.forEach((r) => {
            reportRefs.push({
              id: r.id,
              reportCode: r.report_code,
              title: r.title,
              status: r.status,
              category: r.category,
              neighborhoodName: r.neighborhood_name ?? 'Visakhapatnam',
            });
          });
        }
      } catch {
        dbConnected = false;
        draftAnswer = 'Database connection unavailable while looking up your reports.';
      }
    }
  }
  // 2. Air Quality / Weather Query
  else if (
    q.includes('air quality') ||
    q.includes('aqi') ||
    q.includes('pollution') ||
    q.includes('weather') ||
    q.includes('rain') ||
    q.includes('temperature')
  ) {
    const [aq, wx] = await Promise.all([
      getVizagAirQuality(),
      getVizagWeather(),
    ]);
    sources.push({ label: 'Open-Meteo Weather & Air Quality API', kind: 'open-meteo' });

    const aqPart =
      aq.available && aq.current
        ? `Modeled US AQI in Visakhapatnam is ${aq.current.aqi ?? 'N/A'} (${aq.current.category}), with PM2.5 at ${aq.current.pm25 ?? 'N/A'} µg/m³ and PM10 at ${aq.current.pm10 ?? 'N/A'} µg/m³.`
        : 'Live air-quality telemetry is currently unavailable from Open-Meteo.';
    const wxPart =
      wx.available && wx.current
        ? `Current weather is ${wx.current.temperatureC}°C (${wx.current.condition}), wind ${wx.current.windSpeedKmh} km/h.`
        : '';

    draftAnswer = `${aqPart} ${wxPart} Note: Open-Meteo AQI is a regional modeled estimate, not a street-level sensor reading.`.trim();
    recommendations.push(
      aq.current?.aqi && aq.current.aqi > 100
        ? 'Limit prolonged outdoor exertion near high-traffic corridors like Gajuwaka.'
        : 'Coastal corridors like RK Beach and Beach Road currently show favorable outdoor conditions.'
    );
  }
  // 3. Most Unresolved Reports Query
  else if (
    q.includes('most unresolved') ||
    q.includes('highest') ||
    q.includes('worst') ||
    (q.includes('which neighborhood') && q.includes('report'))
  ) {
    if (!dbConnected) {
      draftAnswer =
        'The PostgreSQL database is offline, so I cannot rank neighborhoods by unresolved report count without inventing data.';
    } else {
      try {
        const res = await query<{
          slug: string;
          name: string;
          unresolved_count: string;
          lat: number;
          lng: number;
        }>(
          `SELECT n.slug, n.name,
                  ST_Y(n.center_location::geometry) AS lat,
                  ST_X(n.center_location::geometry) AS lng,
                  COUNT(r.id) FILTER (
                    WHERE r.visibility = 'public'
                      AND r.status NOT IN ('resolved', 'rejected', 'duplicate')
                  ) AS unresolved_count
           FROM public.neighborhoods n
           LEFT JOIN public.civic_reports r ON r.neighborhood_id = n.id
           GROUP BY n.id
           ORDER BY unresolved_count DESC, n.name ASC
           LIMIT 3`
        );
        sources.push({ label: 'PostgreSQL Neighborhood Analytics', kind: 'database' });
        const top = res.rows[0];
        if (!top || Number(top.unresolved_count) === 0) {
          draftAnswer = 'There are currently 0 unresolved public civic reports across pilot neighborhoods.';
        } else {
          draftAnswer = `${top.name} currently has the most unresolved public reports (${top.unresolved_count} active), followed by ${res.rows
            .slice(1)
            .map((r) => `${r.name} (${r.unresolved_count})`)
            .join(', ')}.`;
          res.rows.forEach((r) => {
            locations.push({
              id: r.slug,
              name: r.name,
              neighborhoodId: r.slug,
              lat: Number(r.lat),
              lng: Number(r.lng),
            });
          });
          recommendations.push(`Inspect ${top.name} on the Live City map to prioritize community confirmations.`);
        }
      } catch {
        dbConnected = false;
        draftAnswer = 'Database unavailable while ranking neighborhoods.';
      }
    }
  }
  // 4. Urgent Attention Query
  else if (q.includes('urgent') || q.includes('critical') || q.includes('priority')) {
    if (!dbConnected) {
      draftAnswer =
        'Live civic database is offline; urgent report prioritization cannot be computed without verified records.';
    } else {
      try {
        const res = await query<{
          id: string;
          report_code: string;
          title: string;
          status: string;
          category: string;
          priority: string;
          neighborhood_name: string | null;
          neighborhood_slug: string | null;
          lat: number;
          lng: number;
        }>(
          `SELECT r.id, r.report_code, r.title, r.status, r.category, r.priority,
                  n.name AS neighborhood_name, n.slug AS neighborhood_slug,
                  ST_Y(r.location::geometry) AS lat,
                  ST_X(r.location::geometry) AS lng
           FROM public.civic_reports r
           LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
           WHERE r.visibility = 'public'
             AND r.status NOT IN ('resolved', 'rejected', 'duplicate')
           ORDER BY CASE r.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,
                    r.created_at DESC
           LIMIT 3`
        );
        sources.push({ label: 'PostgreSQL Priority Queue', kind: 'database' });
        if (res.rows.length === 0) {
          draftAnswer = 'No open public civic issues are currently flagged as urgent in Visakhapatnam.';
        } else {
          draftAnswer = `Top issues needing attention: ${res.rows
            .map((r) => `${r.title} (${r.priority} priority in ${r.neighborhood_name ?? 'Vizag'})`)
            .join('; ')}.`;
          res.rows.forEach((r) => {
            reportRefs.push({
              id: r.id,
              reportCode: r.report_code,
              title: r.title,
              status: r.status,
              category: r.category,
              neighborhoodName: r.neighborhood_name ?? 'Visakhapatnam',
            });
            locations.push({
              id: r.id,
              name: r.neighborhood_name ?? r.title,
              neighborhoodId: r.neighborhood_slug ?? 'rk-beach',
              lat: Number(r.lat),
              lng: Number(r.lng),
              reportId: r.id,
            });
          });
        }
      } catch {
        dbConnected = false;
        draftAnswer = 'Database unavailable while fetching urgent issues.';
      }
    }
  }
  // 5. Neighborhood-Specific Civic Issues
  else {
    const matchedZone = PILOT_ZONES.find((z) => q.includes(z.name.toLowerCase()) || q.includes(z.slug));
    if (!dbConnected) {
      draftAnswer = matchedZone
        ? `Live civic database is offline, so I cannot list verified reports for ${matchedZone.name} right now. You can still jump to ${matchedZone.name} on the Live City map.`
        : 'Live civic database is offline. Ask about Visakhapatnam weather or air quality for live Open-Meteo telemetry, or explore the Pilot Demo Mode.';
      if (matchedZone) {
        locations.push({
          id: matchedZone.slug,
          name: matchedZone.name,
          neighborhoodId: matchedZone.slug,
          lat: matchedZone.lat,
          lng: matchedZone.lng,
        });
      }
    } else {
      try {
        const res = matchedZone
          ? await query<{
              id: string;
              report_code: string;
              title: string;
              status: string;
              category: string;
              neighborhood_name: string;
              neighborhood_slug: string;
              lat: number;
              lng: number;
            }>(
              `SELECT r.id, r.report_code, r.title, r.status, r.category,
                      n.name AS neighborhood_name, n.slug AS neighborhood_slug,
                      ST_Y(r.location::geometry) AS lat,
                      ST_X(r.location::geometry) AS lng
               FROM public.civic_reports r
               JOIN public.neighborhoods n ON n.id = r.neighborhood_id
               WHERE r.visibility = 'public' AND n.slug = $1
               ORDER BY r.created_at DESC
               LIMIT 4`,
              [matchedZone.slug]
            )
          : await query<{
              id: string;
              report_code: string;
              title: string;
              status: string;
              category: string;
              neighborhood_name: string;
              neighborhood_slug: string;
              lat: number;
              lng: number;
            }>(
              `SELECT r.id, r.report_code, r.title, r.status, r.category,
                      COALESCE(n.name, 'Visakhapatnam') AS neighborhood_name,
                      COALESCE(n.slug, 'rk-beach') AS neighborhood_slug,
                      ST_Y(r.location::geometry) AS lat,
                      ST_X(r.location::geometry) AS lng
               FROM public.civic_reports r
               LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
               WHERE r.visibility = 'public'
               ORDER BY r.created_at DESC
               LIMIT 4`
            );
        sources.push({ label: 'PostgreSQL Verified Public Reports', kind: 'database' });

        if (res.rows.length === 0) {
          draftAnswer = matchedZone
            ? `No verified public civic reports are currently listed near ${matchedZone.name}.`
            : 'No verified public civic reports are currently recorded in the database.';
          if (matchedZone) {
            locations.push({
              id: matchedZone.slug,
              name: matchedZone.name,
              neighborhoodId: matchedZone.slug,
              lat: matchedZone.lat,
              lng: matchedZone.lng,
            });
          }
        } else {
          const areaLabel = matchedZone ? `near ${matchedZone.name}` : 'across Visakhapatnam';
          draftAnswer = `Found ${res.rows.length} recent verified public report(s) ${areaLabel}: ${res.rows
            .map((r) => `"${r.title}" (${r.status.replace('_', ' ')})`)
            .join(', ')}.`;
          res.rows.forEach((r) => {
            reportRefs.push({
              id: r.id,
              reportCode: r.report_code,
              title: r.title,
              status: r.status,
              category: r.category,
              neighborhoodName: r.neighborhood_name,
            });
            locations.push({
              id: r.id,
              name: r.neighborhood_name,
              neighborhoodId: r.neighborhood_slug,
              lat: Number(r.lat),
              lng: Number(r.lng),
              reportId: r.id,
            });
          });
        }
      } catch {
        dbConnected = false;
        draftAnswer = 'Unable to query public reports because the database connection failed.';
      }
    }
  }

  const aiRephrased = await tryOpenAiGrounding(rawQuery, draftAnswer);

  return {
    answer: aiRephrased ?? draftAnswer,
    provider: aiRephrased ? 'openai-grounded' : 'deterministic-rule-based',
    databaseConnected: dbConnected,
    sources,
    locations,
    reports: reportRefs,
    recommendations,
    suggestedFollowUps: [
      'What civic issues are reported near RK Beach?',
      'Which neighborhood has the most unresolved reports?',
      'What is the current air quality?',
      'Which issues need urgent attention?',
    ],
    lastUpdated: nowIso,
  };
}
