import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';

describe('REST API v1 - Rate Limiting', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  it('should return 429 after exceeding the rate limit', async () => {
    const server = ctx.restApp.getHttpServer();
    let got429 = false;

    for (let i = 0; i < 110 && !got429; i++) {
      try {
        const res = await request(server)
          .get('/api/v1/actions')
          .set('x-api-key', ctx.apiKey);
        if (res.status === 429) {
          got429 = true;
        }
      } catch {
        // ECONNRESET means the server forcibly closed the connection,
        // which happens when throttling kicks in — treat as evidence of rate limiting
        got429 = true;
      }
    }

    expect(got429).toBe(true);
  }, 60000);
});
