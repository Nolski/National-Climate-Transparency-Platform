import { Controller, Get, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

// TODO: Projections are keyed by year (not standard ID). Implement GET /projections?year=2023
// and GET /projections/:year using GhgProjectionsService.getProjectionByYear()

@ApiTags('Projections')
@Controller('projections')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ProjectionsController {
  @Get()
  @ApiOperation({ summary: 'List projections (not yet implemented)' })
  list() {
    throw new HttpException('Projections endpoint not yet implemented. Projections use a year-based lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get(':year')
  @ApiOperation({ summary: 'Get projections by year (not yet implemented)' })
  findByYear() {
    throw new HttpException('Projections endpoint not yet implemented. Projections use a year-based lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }
}
