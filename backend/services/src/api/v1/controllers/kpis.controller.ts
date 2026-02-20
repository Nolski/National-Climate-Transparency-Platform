import { Controller, Get, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

// TODO: KPIs are nested under actions/programmes/projects and don't have a standalone
// query method. Requires custom aggregation logic to expose as a flat REST resource.

@ApiTags('KPIs')
@Controller('kpis')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class KpisController {
  @Get()
  @ApiOperation({ summary: 'List KPIs (not yet implemented)' })
  list() {
    throw new HttpException('KPIs endpoint not yet implemented. KPIs are nested under actions/programmes and require custom aggregation.', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single KPI (not yet implemented)' })
  findOne() {
    throw new HttpException('KPIs endpoint not yet implemented. KPIs are nested under actions/programmes and require custom aggregation.', HttpStatus.NOT_IMPLEMENTED);
  }
}
