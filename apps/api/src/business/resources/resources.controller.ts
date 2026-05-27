import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResourcesService } from './resources.service';
import { ResourceResponseDto, CurrencyResponseDto } from './dto/resource-response.dto';
import { Public } from '@shared/decorators/public.decorator';

@ApiTags('Resources')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all resources' })
  @ApiResponse({ status: 200, description: 'List of resources', type: [ResourceResponseDto] })
  async findAllResources() {
    return this.resourcesService.findAllResources();
  }

  @Public()
  @Get('currencies')
  @ApiOperation({ summary: 'List all currencies' })
  @ApiResponse({ status: 200, description: 'List of currencies', type: [CurrencyResponseDto] })
  async findAllCurrencies() {
    return this.resourcesService.findAllCurrencies();
  }
}