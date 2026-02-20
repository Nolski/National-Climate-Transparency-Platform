import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiKeyEntity } from '../entities/api-key.entity';
import { ApiAuditLogEntity } from '../entities/api-audit-log.entity';
import { User } from '../entities/user.entity';
import { ApiKeyService } from './api-key.service';

@Module({
  imports: [TypeOrmModule.forFeature([ApiKeyEntity, ApiAuditLogEntity, User])],
  providers: [ApiKeyService],
  exports: [ApiKeyService, TypeOrmModule],
})
export class ApiKeyModule {}
