import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  UseGuards,
  Request,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiKeyService } from '../api-key/api-key.service';
import { Role } from '../casl/role.enum';

class CreateApiKeyDto {
  name: string;
  nonExpiring?: boolean;
}

@ApiTags('API Keys')
@ApiBearerAuth()
@Controller('api-keys')
export class ApiKeyController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() body: CreateApiKeyDto, @Request() req) {
    this.assertAdminRole(req.user);

    if (!body.name || body.name.trim().length === 0) {
      throw new HttpException('API key name is required', HttpStatus.BAD_REQUEST);
    }

    const result = await this.apiKeyService.createKey(
      req.user.id,
      body.name.trim(),
      body.nonExpiring ?? false,
    );

    return {
      message: 'API key created. Store this key securely — it will not be shown again.',
      ...result,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getStatus(@Request() req) {
    this.assertAdminRole(req.user);
    return this.apiKeyService.getKeyStatus(req.user.id);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  async revoke(@Request() req) {
    this.assertAdminRole(req.user);
    const revoked = await this.apiKeyService.revokeKey(req.user.id);
    if (!revoked) {
      throw new HttpException('No active API key found', HttpStatus.NOT_FOUND);
    }
    return { message: 'API key revoked successfully' };
  }

  private assertAdminRole(user: any) {
    if (user.role !== Role.Admin && user.role !== Role.Root) {
      throw new HttpException('Only Admin and Root users can manage API keys', HttpStatus.FORBIDDEN);
    }
  }
}
