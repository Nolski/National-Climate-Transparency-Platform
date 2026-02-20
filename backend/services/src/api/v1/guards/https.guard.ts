import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class HttpsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (process.env.NODE_ENV !== 'prod') return true;

    const req = context.switchToHttp().getRequest();
    const proto = req.protocol || req.headers['x-forwarded-proto'];

    if (proto === 'https') return true;

    throw new ForbiddenException('HTTPS is required for API access in production');
  }
}
