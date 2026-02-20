import { Controller, Get, NotFoundException, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ProjectService } from '../../../project/project.service';
import { ProjectEntity } from '../../../entities/project.entity';
import { QueryAdapter, PaginationQueryParams } from '../query-adapter';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';
import { ProjectResponseDto } from '../dto/project-response.dto';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

@ApiTags('Projects')
@Controller('projects')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ProjectsController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly queryAdapter: QueryAdapter,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all projects with pagination' })
  async list(@Query() params: PaginationQueryParams, @Request() req) {
    const { queryDto, abilityCondition } = this.queryAdapter.build(params, req.user, ProjectEntity);
    const result = await this.projectService.query(queryDto, abilityCondition);
    return PaginatedResponseDto.from(result, ProjectResponseDto, params.page, params.size);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single project by ID' })
  async findOne(@Param('id') id: string) {
    const project = await this.projectService.findProjectById(id);
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return plainToInstance(ProjectResponseDto, project, { excludeExtraneousValues: true });
  }
}
