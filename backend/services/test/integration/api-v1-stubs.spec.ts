import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';

describe('REST API v1 - Stub Endpoints (501 Not Implemented)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  const stubEndpoints = [
    '/api/v1/emissions',
    '/api/v1/emissions/2023',
    '/api/v1/projections',
    '/api/v1/projections/2023',
    '/api/v1/kpis',
    '/api/v1/kpis/1',
    '/api/v1/reports',
    '/api/v1/reports/1',
  ];

  for (const endpoint of stubEndpoints) {
    it(`GET ${endpoint} should return 501`, async () => {
      const res = await request(ctx.restApp.getHttpServer())
        .get(endpoint)
        .set('x-api-key', ctx.apiKey);

      expect(res.status).toBe(501);
    });
  }

  it('should still require authentication for stub endpoints', async () => {
    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/emissions');

    expect(res.status).toBe(401);
  });
});
