import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Observable, tap } from 'rxjs';
import { ApiAuditLogEntity } from '../../../entities/api-audit-log.entity';

@Injectable()
export class ApiAuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApiAuditInterceptor.name);

  constructor(
    @InjectRepository(ApiAuditLogEntity)
    private readonly auditRepo: Repository<ApiAuditLogEntity>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    return next.handle().pipe(
      tap((responseBody) => {
        const apiKey = req.headers?.['x-api-key'];
        const keyPrefix = (typeof apiKey === 'string' && apiKey.length >= 12)
          ? apiKey.substring(0, 12)
          : 'unknown';

        const resultCount = Array.isArray(responseBody?.data) ? responseBody.data.length : null;

        const logEntry = this.auditRepo.create({
          keyPrefix,
          userId: req.user?.id ?? 0,
          method: req.method,
          path: req.path,
          queryParams: Object.keys(req.query || {}).length > 0 ? req.query : null,
          statusCode: res.statusCode,
          resultCount,
        });

        this.auditRepo.save(logEntry).catch((err) =>
          this.logger.warn(`Failed to save audit log: ${err.message}`),
        );
      }),
    );
  }
}
