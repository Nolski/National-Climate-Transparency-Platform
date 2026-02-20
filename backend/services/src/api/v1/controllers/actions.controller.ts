import { Controller, Get, NotFoundException, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ActionService } from '../../../action/action.service';
import { ActionEntity } from '../../../entities/action.entity';
import { QueryAdapter, PaginationQueryParams } from '../query-adapter';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';
import { ActionResponseDto } from '../dto/action-response.dto';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

@ApiTags('Actions')
@Controller('actions')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ActionsController {
  constructor(
    private readonly actionService: ActionService,
    private readonly queryAdapter: QueryAdapter,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all actions with pagination' })
  async list(@Query() params: PaginationQueryParams, @Request() req) {
    const { queryDto, abilityCondition } = this.queryAdapter.build(params, req.user, ActionEntity);
    const result = await this.actionService.query(queryDto, abilityCondition);
    return PaginatedResponseDto.from(result, ActionResponseDto, params.page, params.size);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single action by ID' })
  async findOne(@Param('id') id: string) {
    const action = await this.actionService.findActionById(id);
    if (!action) throw new NotFoundException(`Action ${id} not found`);
    return plainToInstance(ActionResponseDto, action, { excludeExtraneousValues: true });
  }
}
