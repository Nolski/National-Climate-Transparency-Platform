import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_INTERCEPTOR } from '@nestjs/core';
import configuration from '../../configuration';
import { TypeOrmConfigService } from '../../typeorm.config.service';
import { AuthModule } from '../../auth/auth.module';
import { CaslModule } from '../../casl/casl.module';
import { UtilModule } from '../../util/util.module';
import { ApiKeyModule } from '../../api-key/api-key.module';
import { ActionModule } from '../../action/action.module';
import { ProgrammeModule } from '../../programme/programme.module';
import { ProjectModule } from '../../project/project.module';
import { ActivityModule } from '../../activity/activity.module';
import { SupportModule } from '../../support/support.module';
import { ActionsController } from './controllers/actions.controller';
import { ProgrammesController } from './controllers/programmes.controller';
import { ProjectsController } from './controllers/projects.controller';
import { ActivitiesController } from './controllers/activities.controller';
import { SupportController } from './controllers/support.controller';
import { EmissionsController } from './controllers/emissions.controller';
import { ProjectionsController } from './controllers/projections.controller';
import { KpisController } from './controllers/kpis.controller';
import { ReportsController } from './controllers/reports.controller';
import { QueryAdapter } from './query-adapter';
import { ApiAuditInterceptor } from './interceptors/api-audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: [`.env.${process.env.NODE_ENV}`, `.env`],
    }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
      imports: undefined,
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    AuthModule,
    CaslModule,
    UtilModule,
    ApiKeyModule,
    ActionModule,
    ProgrammeModule,
    ProjectModule,
    ActivityModule,
    SupportModule,
  ],
  controllers: [
    ActionsController,
    ProgrammesController,
    ProjectsController,
    ActivitiesController,
    SupportController,
    EmissionsController,
    ProjectionsController,
    KpisController,
    ReportsController,
  ],
  providers: [
    Logger,
    QueryAdapter,
    { provide: APP_INTERCEPTOR, useClass: ApiAuditInterceptor },
  ],
})
export class RestApiModule {}
