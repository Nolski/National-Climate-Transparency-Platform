import { Controller, Get, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

// TODO: Reports use a two-dimensional lookup by annex number and table number
// (e.g., GET /reports/:annexNumber/:tableNumber). Requires custom query params
// and response shapes per report type.

@ApiTags('Reports')
@Controller('reports')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class ReportsController {
  @Get()
  @ApiOperation({ summary: 'List reports (not yet implemented)' })
  list() {
    throw new HttpException('Reports endpoint not yet implemented. Reports use a two-dimensional annex/table lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single report (not yet implemented)' })
  findOne() {
    throw new HttpException('Reports endpoint not yet implemented. Reports use a two-dimensional annex/table lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }
}
