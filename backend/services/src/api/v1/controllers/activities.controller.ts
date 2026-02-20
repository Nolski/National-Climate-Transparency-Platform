import { Controller, Get, NotFoundException, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ActivityService } from '../../../activity/activity.service';
import { ActivityEntity } from '../../../entities/activity.entity';
import { QueryAdapter, PaginationQueryParams } from '../query-adapter';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';
import { ActivityResponseDto } from '../dto/activity-response.dto';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

@ApiTags('Activities')
@Controller('activities')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ActivitiesController {
  constructor(
    private readonly activityService: ActivityService,
    private readonly queryAdapter: QueryAdapter,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all activities with pagination' })
  async list(@Query() params: PaginationQueryParams, @Request() req) {
    const { queryDto, abilityCondition } = this.queryAdapter.build(params, req.user, ActivityEntity);
    const result = await this.activityService.query(queryDto, abilityCondition);
    return PaginatedResponseDto.from(result, ActivityResponseDto, params.page, params.size);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single activity by ID' })
  async findOne(@Param('id') id: string) {
    const activity = await this.activityService.findActivityById(id);
    if (!activity) throw new NotFoundException(`Activity ${id} not found`);
    return plainToInstance(ActivityResponseDto, activity, { excludeExtraneousValues: true });
  }
}
