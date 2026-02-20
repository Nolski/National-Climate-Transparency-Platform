import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';
import { createHash, randomBytes } from 'crypto';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiKeyEntity } from '../../src/entities/api-key.entity';
import { Repository } from 'typeorm';

describe('API Key Lifecycle', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  it('should authenticate with a valid API key', async () => {
    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions')
      .set('x-api-key', ctx.apiKey);

    expect(res.status).not.toBe(401);
  });

  it('should reject requests without an API key', async () => {
    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions');

    expect(res.status).toBe(401);
  });

  it('should reject requests with an invalid API key', async () => {
    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions')
      .set('x-api-key', 'invalid-key-that-does-not-exist');

    expect(res.status).toBe(401);
  });

  it('should reject requests with an expired API key', async () => {
    const apiKeyRepo = ctx.restApp.get<Repository<ApiKeyEntity>>(
      getRepositoryToken(ApiKeyEntity),
    );

    const rawKey = randomBytes(32).toString('hex');
    const prefix = rawKey.substring(0, 12);
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    const expired = apiKeyRepo.create({
      name: 'Expired Key',
      prefix,
      keyHash,
      userId: ctx.adminUser.id,
      expiresAt: new Date(Date.now() - 1000),
    });
    await apiKeyRepo.save(expired);

    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions')
      .set('x-api-key', rawKey);

    expect(res.status).toBe(401);
  });

  it('should reject requests with a revoked API key', async () => {
    const apiKeyRepo = ctx.restApp.get<Repository<ApiKeyEntity>>(
      getRepositoryToken(ApiKeyEntity),
    );

    const rawKey = randomBytes(32).toString('hex');
    const prefix = rawKey.substring(0, 12);
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    const revoked = apiKeyRepo.create({
      name: 'Revoked Key',
      prefix,
      keyHash,
      userId: ctx.adminUser.id,
      expiresAt: null,
      revoked: true,
    });
    await apiKeyRepo.save(revoked);

    const res = await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions')
      .set('x-api-key', rawKey);

    expect(res.status).toBe(401);
  });
});
