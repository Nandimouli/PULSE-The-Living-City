import { z } from 'zod';
import { REPORT_STATUSES } from '../utils/workflow.js';

export const adminUpdateStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(REPORT_STATUSES),
    note: z.string().trim().min(2).max(500).optional(),
    remarks: z.string().trim().max(1000).optional(),
  }),
});

export const adminAssignReportSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      assigneeId: z.string().uuid().optional(),
      departmentId: z.string().uuid().optional(),
      note: z.string().trim().max(500).optional(),
    })
    .refine((d) => Boolean(d.assigneeId || d.departmentId), {
      message: 'Provide either assigneeId or departmentId.',
    }),
});

export const adminCitizenRoleSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    role: z.enum(['citizen', 'moderator', 'admin']),
  }),
});

export const adminModerationCommentSchema = z.object({
  params: z.object({ commentId: z.string().uuid() }),
  body: z.object({
    action: z.enum(['dismiss', 'remove']),
    note: z.string().trim().max(300).optional(),
  }),
});

export const adminAnnouncementSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(160),
    message: z.string().trim().min(5).max(1000),
    severity: z.enum(['info', 'warning', 'critical']).default('info'),
    neighborhoodId: z.string().uuid().optional(),
  }),
});
