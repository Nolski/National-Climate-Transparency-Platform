import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';

describe('REST API v1 - Actions', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  describe('GET /api/v1/actions', () => {
    it('should return 200 with pagination metadata', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/actions')
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.meta).toHaveProperty('totalItems');
      expect(res.body.meta).toHaveProperty('currentPage');
      expect(res.body.meta).toHaveProperty('totalPages');
      expect(res.body.meta).toHaveProperty('itemsPerPage');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should reject requests without API key with 401', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/actions');

      expect(res.status).toBe(401);
    });

    it('should respect pagination params', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/actions?page=1&size=5')
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(200);
      expect(res.body.meta.currentPage).toBe(1);
      expect(res.body.meta.itemsPerPage).toBe(5);
    });
  });

  describe('GET /api/v1/actions/:id', () => {
    it('should return 404 for a non-existent action', async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get('/api/v1/actions/nonexistent-id-12345')
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(404);
    });
  });
});
