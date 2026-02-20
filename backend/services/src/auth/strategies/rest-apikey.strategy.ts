import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { HeaderAPIKeyStrategy } from 'passport-headerapikey';
import { ApiKeyService } from '../../api-key/api-key.service';

@Injectable()
export class RestApiKeyStrategy extends PassportStrategy(HeaderAPIKeyStrategy, 'rest-api-key') {
  constructor(private readonly apiKeyService: ApiKeyService) {
    super({ header: 'x-api-key', prefix: '' }, true, async (apiKey, done) => {
      const user = await this.apiKeyService.validateKey(apiKey);
      if (user) {
        return done(null, user);
      }
      return done(new UnauthorizedException('Invalid or expired API key'), null);
    });
  }
}
