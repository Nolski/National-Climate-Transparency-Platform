import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ApiKeyThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const apiKey = req.headers?.['x-api-key'];
    if (apiKey && typeof apiKey === 'string' && apiKey.length >= 12) {
      return apiKey.substring(0, 12);
    }
    return req.ip;
  }
}
