import crypto from 'node:crypto';

export const REPORT_CATEGORIES = [
  'road',
  'sanitation',
  'water',
  'lighting',
  'traffic',
  'infrastructure',
  'environment',
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_STATUSES = [
  'Submitted',
  'Under Review',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
  'Duplicate',
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const ALLOWED_STATUS_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  Submitted: ['Under Review', 'Verified', 'Rejected', 'Duplicate'],
  'Under Review': ['Verified', 'Rejected', 'Duplicate'],
  Verified: ['Assigned', 'In Progress', 'Rejected', 'Duplicate'],
  Assigned: ['In Progress', 'Resolved', 'Rejected'],
  'In Progress': ['Resolved', 'Rejected'],
  Resolved: [],
  Rejected: [],
  Duplicate: [],
};

export function isValidStatusTransition(from: ReportStatus, to: ReportStatus): boolean {
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function generateReportCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PULSE-${datePart}-${randomPart}`;
}
