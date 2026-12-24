import { z } from 'zod';
import { REPORT_CATEGORIES, REPORT_STATUSES } from '../utils/workflow.js';

export const createReportSchema = z.object({
  body: z.object({
    title: z.string().trim().min(5).max(160),
    description: z.string().trim().min(10).max(2000),
    category: z.enum(REPORT_CATEGORIES),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    neighborhoodId: z.string().uuid().optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  }),
});

export const updateReportSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      title: z.string().trim().min(5).max(160).optional(),
      description: z.string().trim().min(10).max(2000).optional(),
      category: z.enum(REPORT_CATEGORIES).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one editable field must be provided.',
    }),
});

export const listReportsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    category: z.enum(REPORT_CATEGORIES).optional(),
    status: z.enum(REPORT_STATUSES).optional(),
    neighborhoodId: z.string().uuid().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusMeters: z.coerce.number().min(50).max(25000).default(2000),
    sort: z
      .enum(['newest', 'oldest', 'most_confirmed', 'recently_resolved'])
      .default('newest'),
    format: z.enum(['json', 'geojson']).default('json'),
  }),
});

export const nearbyReportsSchema = z.object({
  query: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    radiusMeters: z.coerce.number().min(25).max(10000).default(500),
  }),
});

export const reportIdParamSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
});

export const trackReportSchema = z.object({
  params: z.object({
    code: z.string().trim().regex(/^PULSE-\d{8}-[A-Z0-9]{6}$/, 'Invalid report tracking code.'),
  }),
});

export const createCommentSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    comment: z.string().trim().min(1).max(1000),
  }),
});

export const updateCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    commentId: z.string().uuid(),
  }),
  body: z.object({
    comment: z.string().trim().min(1).max(1000),
  }),
});

export const commentParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    commentId: z.string().uuid(),
  }),
});

export const flagCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    commentId: z.string().uuid(),
  }),
  body: z.object({
    reason: z.string().trim().min(3).max(300),
  }),
});
