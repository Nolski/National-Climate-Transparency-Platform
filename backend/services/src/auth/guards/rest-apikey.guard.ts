import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RestApiKeyGuard extends AuthGuard('rest-api-key') {}
