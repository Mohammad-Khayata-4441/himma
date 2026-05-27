import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LocationsService } from './locations.service';
import { CityWithNeighborhoodsDto, NeighborhoodResponseDto } from './dto/location-response.dto';
import { Public } from '@shared/decorators/public.decorator';

@ApiTags('Locations')
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Public()
  @Get('cities')
  @ApiOperation({ summary: 'List all cities with neighborhoods' })
  @ApiResponse({ status: 200, description: 'List of cities', type: [CityWithNeighborhoodsDto] })
  async findAllCities() {
    return this.locationsService.findAllCities();
  }

  @Public()
  @Get('cities/:id')
  @ApiOperation({ summary: 'Get city by ID' })
  @ApiResponse({ status: 200, description: 'City details', type: CityWithNeighborhoodsDto })
  async findCityById(@Param('id', ParseIntPipe) id: number) {
    return this.locationsService.findCityById(BigInt(id));
  }

  @Public()
  @Get('cities/:cityId/neighborhoods')
  @ApiOperation({ summary: 'List neighborhoods by city' })
  @ApiResponse({ status: 200, description: 'List of neighborhoods', type: [NeighborhoodResponseDto] })
  async findNeighborhoodsByCity(@Param('cityId', ParseIntPipe) cityId: number) {
    return this.locationsService.findNeighborhoodsByCity(BigInt(cityId));
  }
}