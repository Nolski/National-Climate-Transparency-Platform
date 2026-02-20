import { Controller, Get, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestApiKeyGuard } from '../../../auth/guards/rest-apikey.guard';
import { ApiKeyThrottlerGuard } from '../guards/api-key-throttler.guard';

// TODO: Emissions are keyed by year (not standard ID). Implement GET /emissions?year=2023
// and GET /emissions/:year using GhgEmissionsService.getEmissionByYear()

@ApiTags('Emissions')
@Controller('emissions')
@UseGuards(RestApiKeyGuard, ApiKeyThrottlerGuard)
export class EmissionsController {
  @Get()
  @ApiOperation({ summary: 'List emissions (not yet implemented)' })
  list() {
    throw new HttpException('Emissions endpoint not yet implemented. Emissions use a year-based lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get(':year')
  @ApiOperation({ summary: 'Get emissions by year (not yet implemented)' })
  findByYear() {
    throw new HttpException('Emissions endpoint not yet implemented. Emissions use a year-based lookup that requires custom API design.', HttpStatus.NOT_IMPLEMENTED);
  }
}
