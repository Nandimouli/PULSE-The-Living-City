import { z } from 'zod';
import { REPORT_CATEGORIES } from '../utils/workflow.js';

export const simulateScenarioSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    save: z.boolean().optional().default(false),
    resolutionRatePct: z.coerce.number().min(0).max(100),
    avgResolutionHours: z.coerce.number().min(1).max(720),
    participationMultiplier: z.coerce.number().min(0.2).max(3),
    newReportsPerWeek: z.coerce.number().int().min(0).max(500),
  }),
});

export const aiCategorizeSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().max(2000).default(''),
  }),
});

export const aiDuplicatesSchema = z.object({
  body: z.object({
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    category: z.enum(REPORT_CATEGORIES),
    title: z.string().trim().max(160).default(''),
  }),
});

export const aiAssistantSchema = z.object({
  body: z.object({
    query: z.string().trim().min(2).max(500),
  }),
});
