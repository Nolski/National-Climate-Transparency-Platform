import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { RestApiModule } from '../../src/api/v1/rest-api.module';
import { getRepositoryToken, getDataSourceToken } from '@nestjs/typeorm';
import { User } from '../../src/entities/user.entity';
import { ApiKeyEntity } from '../../src/entities/api-key.entity';
import { DataSource, Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import { Role } from '../../src/casl/role.enum';
import { activityViewSQL } from '../../src/entities/activity.view.entity';
import { projectViewSQL } from '../../src/entities/project.view.entity';
import { programmeViewSQL } from '../../src/entities/programme.view.entity';
import { actionViewSQL } from '../../src/entities/action.view.entity';
import { reportFiveViewSQL } from '../../src/entities/report.five.view.entity';

export interface TestContext {
  restApp: INestApplication;
  apiKey: string;
  apiKeyPrefix: string;
  adminUser: User;
}

async function createMaterializedViews(dataSource: DataSource): Promise<void> {
  const qr = dataSource.createQueryRunner();
  try {
    // Drop views first (they depend on the aggregate function)
    await qr.query(`DROP MATERIALIZED VIEW IF EXISTS report_five_view_entity CASCADE`);
    await qr.query(`DROP MATERIALIZED VIEW IF EXISTS action_view_entity CASCADE`);
    await qr.query(`DROP MATERIALIZED VIEW IF EXISTS programme_view_entity CASCADE`);
    await qr.query(`DROP MATERIALIZED VIEW IF EXISTS project_view_entity CASCADE`);
    await qr.query(`DROP MATERIALIZED VIEW IF EXISTS activity_view_entity CASCADE`);

    // Now safe to drop and recreate the aggregate + its backing function
    await qr.query(`DROP AGGREGATE IF EXISTS custom_array_agg(character varying[]);`);
    await qr.query(`
      CREATE OR REPLACE FUNCTION custom_array_merge(character varying[], character varying[])
      RETURNS character varying[] AS $$
      DECLARE
          merged_array character varying[];
          element character varying;
      BEGIN
          merged_array := $1;
          FOREACH element IN ARRAY $2 LOOP
              IF element NOT IN (SELECT unnest(merged_array)) THEN
                  merged_array := merged_array || element;
              END IF;
          END LOOP;
          RETURN merged_array;
      END;
      $$ LANGUAGE plpgsql;
    `);
    await qr.query(`
      CREATE AGGREGATE custom_array_agg(character varying[]) (
          SFUNC = custom_array_merge,
          STYPE = character varying[]
      );
    `);

    // Recreate views in dependency order
    await qr.query(`CREATE MATERIALIZED VIEW activity_view_entity AS\n${activityViewSQL}`);
    await qr.query(`CREATE MATERIALIZED VIEW project_view_entity AS\n${projectViewSQL}`);
    await qr.query(`CREATE MATERIALIZED VIEW programme_view_entity AS\n${programmeViewSQL}`);
    await qr.query(`CREATE MATERIALIZED VIEW action_view_entity AS\n${actionViewSQL}`);
    await qr.query(`CREATE MATERIALIZED VIEW report_five_view_entity AS\n${reportFiveViewSQL}`);
  } finally {
    await qr.release();
  }
}

export async function setupTestApps(): Promise<TestContext> {
  const restModule: TestingModule = await Test.createTestingModule({
    imports: [RestApiModule],
  }).compile();

  const restApp = restModule.createNestApplication();
  restApp.setGlobalPrefix('/api/v1');
  restApp.useGlobalPipes(new ValidationPipe({ transform: true }));
  await restApp.init();

  const dataSource = restModule.get<DataSource>(getDataSourceToken());
  // synchronize: false in test config to avoid race conditions from multiple
  // TypeORM forRootAsync() registrations; run it once here instead
  await dataSource.synchronize();
  await createMaterializedViews(dataSource);

  const userRepo = restModule.get<Repository<User>>(getRepositoryToken(User));
  const apiKeyRepo = restModule.get<Repository<ApiKeyEntity>>(getRepositoryToken(ApiKeyEntity));

  let adminUser = await userRepo.findOne({ where: { email: 'test-admin@test.com' } });
  if (!adminUser) {
    adminUser = userRepo.create({
      email: 'test-admin@test.com',
      password: '$2b$10$placeholder',
      name: 'Test Admin',
      role: Role.Admin,
      country: 'TST',
      createdTime: Date.now(),
    });
    adminUser = await userRepo.save(adminUser);
  }

  const rawKey = randomBytes(32).toString('hex');
  const prefix = rawKey.substring(0, 12);
  const keyHash = createHash('sha256').update(rawKey).digest('hex');

  const apiKeyEntity = apiKeyRepo.create({
    name: 'Test Key',
    prefix,
    keyHash,
    userId: adminUser.id,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });
  await apiKeyRepo.save(apiKeyEntity);

  return {
    restApp,
    apiKey: rawKey,
    apiKeyPrefix: prefix,
    adminUser,
  };
}

export async function teardownTestApps(ctx: TestContext): Promise<void> {
  if (ctx?.restApp) {
    // Allow fire-and-forget DB operations (e.g. updateLastUsed) to complete
    await new Promise((r) => setTimeout(r, 300));
    await ctx.restApp.close();
  }
}
