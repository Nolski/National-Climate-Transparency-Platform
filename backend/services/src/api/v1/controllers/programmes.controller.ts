import { Controller, Get, NotFoundException, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ProgrammeService } from '../../../programme/programme.service';
import { ProgrammeEntity } from '../../../entities/programme.entity';
import { QueryAdapter, PaginationQueryParams } from '../query-adapter';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';
import { ProgrammeResponseDto } from '../dto/programme-response.dto';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

@ApiTags('Programmes')
@Controller('programmes')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ProgrammesController {
  constructor(
    private readonly programmeService: ProgrammeService,
    private readonly queryAdapter: QueryAdapter,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all programmes with pagination' })
  async list(@Query() params: PaginationQueryParams, @Request() req) {
    const { queryDto, abilityCondition } = this.queryAdapter.build(params, req.user, ProgrammeEntity);
    const result = await this.programmeService.query(queryDto, abilityCondition);
    return PaginatedResponseDto.from(result, ProgrammeResponseDto, params.page, params.size);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single programme by ID' })
  async findOne(@Param('id') id: string) {
    const programme = await this.programmeService.findProgrammeById(id);
    if (!programme) throw new NotFoundException(`Programme ${id} not found`);
    return plainToInstance(ProgrammeResponseDto, programme, { excludeExtraneousValues: true });
  }
}
