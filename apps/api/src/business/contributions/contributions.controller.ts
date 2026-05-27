import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContributionsService } from './contributions.service';
import { CreateContributionDto, UpdateContributionDto, ApproveContributionDto, CreateDeliveryDto, ContributionQueryDto } from './dto/contribution.dto';

@ApiTags('Contributions')
@Controller('contributions')
export class ContributionsController {
  constructor(private readonly contributionsService: ContributionsService) {}

  @Get('my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user contributions' })
  async findMy(
    @Request() req: { user: { sub: string } },
    @Query() query: ContributionQueryDto,
  ) {
    return this.contributionsService.findByUser(BigInt(req.user.sub), query);
  }

  @Get('initiative/:initiativeId')
  @ApiOperation({ summary: 'Get contributions for an initiative' })
  async findByInitiative(
    @Param('initiativeId', ParseIntPipe) initiativeId: number,
    @Query() query: ContributionQueryDto,
  ) {
    return this.contributionsService.findByInitiative(BigInt(initiativeId), query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contribution by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.contributionsService.findById(BigInt(id));
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new contribution' })
  async create(
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateContributionDto,
  ) {
    return this.contributionsService.create(dto, BigInt(req.user.sub));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a contribution' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateContributionDto,
  ) {
    return this.contributionsService.update(BigInt(id), dto);
  }

  @Post(':id/approve')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a contribution' })
  async approve(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
    @Body() dto: ApproveContributionDto,
  ) {
    return this.contributionsService.approve(BigInt(id), BigInt(req.user.sub), dto);
  }

  @Post(':id/cancel')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel a contribution' })
  async cancel(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
  ) {
    return this.contributionsService.cancel(BigInt(id), BigInt(req.user.sub));
  }

  @Post(':id/deliveries')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a delivery to a contribution' })
  async addDelivery(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateDeliveryDto,
  ) {
    return this.contributionsService.addDelivery(BigInt(id), dto, BigInt(req.user.sub));
  }

  @Get(':id/deliveries')
  @ApiOperation({ summary: 'Get deliveries for a contribution' })
  async getDeliveries(@Param('id', ParseIntPipe) id: number) {
    return this.contributionsService.getDeliveries(BigInt(id));
  }
}