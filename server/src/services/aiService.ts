import { query } from '../config/database.js';
import { env } from '../config/environment.js';
import type { ReportCategory } from '../utils/workflow.js';

const KEYWORD_RULES: { category: ReportCategory; keywords: string[] }[] = [
  { category: 'lighting', keywords: ['light', 'lamp', 'bulb', 'pole', 'dark', 'street light'] },
  { category: 'road', keywords: ['pothole', 'road', 'asphalt', 'crack', 'speed breaker', 'lane'] },
  { category: 'water', keywords: ['water', 'drain', 'flood', 'leak', 'pipe', 'sewage', 'clog'] },
  { category: 'sanitation', keywords: ['garbage', 'trash', 'waste', 'bin', 'litter', 'dump', 'smell'] },
  { category: 'traffic', keywords: ['traffic', 'signal', 'congestion', 'jam', 'crosswalk', 'parking'] },
  { category: 'environment', keywords: ['dust', 'smoke', 'air', 'pollution', 'tree', 'erosion', 'noise'] },
  { category: 'infrastructure', keywords: ['bench', 'footpath', 'curb', 'shelter', 'railing', 'bridge'] },
];

export function categorizeRuleBased(title: string, description: string): {
  suggestedCategory: ReportCategory;
  confidence: 'low' | 'medium' | 'high';
  provider: 'rule-based-fallback';
  matchedKeywords: string[];
} {
  const text = `${title} ${description}`.toLowerCase();
  let bestCategory: ReportCategory = 'infrastructure';
  let bestMatches: string[] = [];

  for (const rule of KEYWORD_RULES) {
    const matches = rule.keywords.filter((kw) => text.includes(kw));
    if (matches.length > bestMatches.length) {
      bestMatches = matches;
      bestCategory = rule.category;
    }
  }

  return {
    suggestedCategory: bestCategory,
    confidence: bestMatches.length >= 2 ? 'high' : bestMatches.length === 1 ? 'medium' : 'low',
    provider: 'rule-based-fallback',
    matchedKeywords: bestMatches,
  };
}

export async function suggestCategory(title: string, description: string) {
  // Always validate and fall back cleanly to rule-based categorization if no AI key
  const fallback = categorizeRuleBased(title, description);

  if (!env.isAiConfigured || !env.OPENAI_API_KEY) {
    return {
      ...fallback,
      requiresUserApproval: true,
      note: 'Using deterministic rule-based fallback (no external AI API key configured).',
    };
  }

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
        temperature: 0.1,
        messages: [
          {
            role: 'system',
            content:
              'Classify the civic report into exactly one category from: road, sanitation, water, lighting, traffic, infrastructure, environment. Reply with JSON {"category":"..."}.',
          },
          { role: 'user', content: `Title: ${title}\nDescription: ${description}` },
        ],
      }),
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
    const data = (await res.json()) as any;
    const content = String(data.choices?.[0]?.message?.content ?? '');
    const parsed = JSON.parse(content);
    const valid = KEYWORD_RULES.some((r) => r.category === parsed.category);
    if (!valid) throw new Error('Invalid AI category output');

    return {
      suggestedCategory: parsed.category as ReportCategory,
      confidence: 'high' as const,
      provider: 'openai',
      matchedKeywords: [],
      requiresUserApproval: true,
      note: 'AI suggestion—review and accept before submitting.',
    };
  } catch {
    return {
      ...fallback,
      requiresUserApproval: true,
      note: 'External AI unavailable; using rule-based fallback.',
    };
  }
}

export function improveDescriptionRuleBased(title: string, description: string) {
  const cleanTitle = title.trim().replace(/\s+/g, ' ');
  const capitalizedTitle = cleanTitle
    ? cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1)
    : 'Civic Issue Report';

  const cleanDesc = description.trim().replace(/\s+/g, ' ');
  const structuredDescription =
    cleanDesc.length > 0
      ? `${cleanDesc.charAt(0).toUpperCase() + cleanDesc.slice(1)}${cleanDesc.endsWith('.') ? '' : '.'} Observed in Visakhapatnam; submitted for community verification.`
      : '';

  return {
    provider: 'rule-based-fallback',
    requiresUserApproval: true,
    suggestedTitle: capitalizedTitle,
    suggestedDescription: structuredDescription,
    note: 'Rule-based clarity enhancement (no external AI key configured). Review before applying.',
  };
}

export async function findPotentialDuplicates(params: {
  latitude: number;
  longitude: number;
  category: ReportCategory;
  title: string;
}) {
  if (!env.isDatabaseConfigured) {
    return {
      databaseConnected: false,
      duplicates: [],
      note: 'Database offline; spatial duplicate check unavailable.',
    };
  }

  const res = await query(
    `SELECT
       id, report_code, title, category, status, latitude, longitude, created_at,
       ROUND(ST_Distance(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography)::numeric, 1) AS distance_meters
     FROM public.civic_reports
     WHERE visibility = 'public'
       AND category = $3
       AND ST_DWithin(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, 250)
     ORDER BY distance_meters ASC
     LIMIT 5`,
    [params.longitude, params.latitude, params.category]
  );

  return {
    databaseConnected: true,
    duplicates: res.rows,
    note: 'Reports within 250m matching the same category.',
  };
}
