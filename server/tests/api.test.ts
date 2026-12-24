import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { categorizeRuleBased } from '../src/services/aiService.js';
import { computeCityHealthIndex } from '../src/services/intelligenceService.js';
import { runDeterministicSimulation } from '../src/services/timeMachineService.js';
import { generateReportCode, isValidStatusTransition } from '../src/utils/workflow.js';

const app = createApp();

describe('PULSE Backend API & Workflow Tests', () => {
  it('GET /api/v1/health returns 200 and service status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('pulse-server');
  });

  it('returns 404 JSON envelope for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('blocks unauthenticated access to protected endpoints with 401', async () => {
    const resMe = await request(app).get('/api/v1/auth/me');
    expect(resMe.status).toBe(401);
    expect(resMe.body.error.code).toBe('UNAUTHORIZED');

    const resProfile = await request(app).get('/api/v1/profile');
    expect(resProfile.status).toBe(401);

    const resCreate = await request(app).post('/api/v1/reports').send({});
    expect(resCreate.status).toBe(401);

    const resAdmin = await request(app).get('/api/v1/admin/reports');
    expect(resAdmin.status).toBe(401);
  });

  it('validates query parameters on GET /api/v1/reports/nearby (400 on invalid lat/lng)', async () => {
    const res = await request(app).get('/api/v1/reports/nearby?lat=999&lng=83.3');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('validates UUID params on GET /api/v1/reports/:id (400 on non-UUID)', async () => {
    const res = await request(app).get('/api/v1/reports/not-a-uuid');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 DATABASE_UNAVAILABLE gracefully when DB is not configured', async () => {
    const res = await request(app).get('/api/v1/neighborhoods');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

  it('enforces controlled report status transitions', () => {
    expect(isValidStatusTransition('Submitted', 'Under Review')).toBe(true);
    expect(isValidStatusTransition('Submitted', 'Verified')).toBe(true);
    expect(isValidStatusTransition('Submitted', 'Resolved')).toBe(false);
    expect(isValidStatusTransition('Verified', 'Assigned')).toBe(true);
    expect(isValidStatusTransition('In Progress', 'Resolved')).toBe(true);
    expect(isValidStatusTransition('Resolved', 'Submitted')).toBe(false);
    expect(isValidStatusTransition('Rejected', 'Verified')).toBe(false);
  });

  it('generates unique PULSE tracking codes', () => {
    const code1 = generateReportCode();
    const code2 = generateReportCode();
    expect(code1).toMatch(/^PULSE-\d{8}-[A-F0-9]{6}$/);
    expect(code1).not.toBe(code2);
  });

  it('blocks unauthenticated access to Phase 5 notifications and impact passport', async () => {
    const resNotif = await request(app).get('/api/v1/notifications');
    expect(resNotif.status).toBe(401);

    const resReadAll = await request(app).patch('/api/v1/notifications/read-all');
    expect(resReadAll.status).toBe(401);

    const resPassport = await request(app).get('/api/v1/profile/passport');
    expect(resPassport.status).toBe(401);
  });

  it('validates tracking code format on GET /api/v1/reports/track/:code', async () => {
    const res = await request(app).get('/api/v1/reports/track/INVALID-CODE');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('computes City Health Index and handles insufficient data without inventing scores', () => {
    const insufficient = computeCityHealthIndex({
      totalPublic: 2,
      resolvedCount: 1,
      unresolvedCount: 1,
      avgResolutionHours: 12,
      aqi: 45,
      confirmationsCount: 4,
    });
    expect(insufficient.sufficientData).toBe(false);
    expect(insufficient.score).toBeNull();
    expect(insufficient.confidence).toBe('insufficient');

    const sufficient = computeCityHealthIndex({
      totalPublic: 12,
      resolvedCount: 9,
      unresolvedCount: 3,
      avgResolutionHours: 24,
      aqi: 50,
      confirmationsCount: 24,
    });
    expect(sufficient.sufficientData).toBe(true);
    expect(sufficient.score).toBeGreaterThan(0);
    expect(sufficient.score).toBeLessThanOrEqual(100);
  });

  it('runs deterministic what-if simulation and protects saved scenarios', async () => {
    const sim = runDeterministicSimulation({
      resolutionRatePct: 80,
      avgResolutionHours: 24,
      participationMultiplier: 1.5,
      newReportsPerWeek: 20,
    });
    expect(sim.isSimulation).toBe(true);
    expect(sim.outcomes.projectedWeeklyResolved).toBe(16);

    const unauthSaved = await request(app).get('/api/v1/time-machine/scenarios');
    expect(unauthSaved.status).toBe(401);
  });

  it('categorizes reports via rule-based fallback and validates POST /api/v1/ai/categorize', async () => {
    const rule = categorizeRuleBased('Streetlight outage near RK Beach', 'Lamp pole is dark');
    expect(rule.suggestedCategory).toBe('lighting');
    expect(rule.provider).toBe('rule-based-fallback');

    const res = await request(app)
      .post('/api/v1/ai/categorize')
      .send({ title: 'Large pothole on main road', description: 'Asphalt is damaged' });
    expect(res.status).toBe(200);
    expect(res.body.data.suggestedCategory).toBe('road');
  });

  it('blocks unauthenticated access to all Phase 7 Admin Control Room endpoints', async () => {
    const endpoints = [
      '/api/v1/admin/overview',
      '/api/v1/admin/departments',
      '/api/v1/admin/citizens',
      '/api/v1/admin/moderation',
      '/api/v1/admin/announcements',
    ];
    for (const ep of endpoints) {
      const res = await request(app).get(ep);
      expect(res.status).toBe(401);
    }

    const resAnnounce = await request(app)
      .post('/api/v1/admin/announcements')
      .send({ title: 'Test', message: 'Testing auth guard' });
    expect(resAnnounce.status).toBe(401);
  });
});
