import { Controller, Get, NotFoundException, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { SupportService } from '../../../support/support.service';
import { SupportEntity } from '../../../entities/support.entity';
import { QueryAdapter, PaginationQueryParams } from '../query-adapter';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';
import { SupportResponseDto } from '../dto/support-response.dto';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

@ApiTags('Support')
@Controller('support')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class SupportController {
  constructor(
    private readonly supportService: SupportService,
    private readonly queryAdapter: QueryAdapter,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all support records with pagination' })
  async list(@Query() params: PaginationQueryParams, @Request() req) {
    const { queryDto, abilityCondition } = this.queryAdapter.build(params, req.user, SupportEntity);
    const result = await this.supportService.query(queryDto, abilityCondition);
    return PaginatedResponseDto.from(result, SupportResponseDto, params.page, params.size);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single support record by ID' })
  async findOne(@Param('id') id: string) {
    const support = await this.supportService.findSupportByIdWithActivity(id);
    if (!support) throw new NotFoundException(`Support ${id} not found`);
    return plainToInstance(SupportResponseDto, support, { excludeExtraneousValues: true });
  }
}
