import * as request from 'supertest';
import { setupTestApps, teardownTestApps, TestContext } from './setup';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiAuditLogEntity } from '../../src/entities/api-audit-log.entity';
import { Repository } from 'typeorm';

describe('REST API v1 - Audit Logging', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await setupTestApps();
  });

  afterAll(async () => {
    await teardownTestApps(ctx);
  });

  it('should create an audit log entry for successful requests', async () => {
    const auditRepo = ctx.restApp.get<Repository<ApiAuditLogEntity>>(
      getRepositoryToken(ApiAuditLogEntity),
    );

    const countBefore = await auditRepo.count();

    await request(ctx.restApp.getHttpServer())
      .get('/api/v1/actions')
      .set('x-api-key', ctx.apiKey);

    // Audit logging is fire-and-forget, give it a moment
    await new Promise((resolve) => setTimeout(resolve, 500));

    const countAfter = await auditRepo.count();
    expect(countAfter).toBeGreaterThan(countBefore);

    const latest = await auditRepo.findOne({
      where: {},
      order: { id: 'DESC' },
    });
    expect(latest).toBeTruthy();
    expect(latest.method).toBe('GET');
    expect(latest.path).toContain('actions');
    expect(latest.keyPrefix).toBe(ctx.apiKeyPrefix);
    expect(latest.userId).toBe(ctx.adminUser.id);
    expect(latest.statusCode).toBe(200);
  });
});
