import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';

describe('REST API v1 - Activities', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  describe('GET /api/v1/activities', () => {
    it('should return 200 with pagination metadata', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/activities')
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should reject requests without API key', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/activities');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/activities/:id', () => {
    it('should return 404 for a non-existent activity', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/activities/nonexistent-id-12345')
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(404);
    });
  });
});
