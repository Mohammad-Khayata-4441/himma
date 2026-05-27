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
import { InitiativesService } from './initiatives.service';
import { CreateInitiativeDto, UpdateInitiativeDto, InitiativeQueryDto, JoinInitiativeDto } from './dto/initiative.dto';
import { Public } from '@shared/decorators/public.decorator';

@ApiTags('Initiatives')
@Controller('initiatives')
export class InitiativesController {
  constructor(private readonly initiativesService: InitiativesService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List public initiatives' })
  async findPublic(@Query() query: InitiativeQueryDto) {
    return this.initiativesService.findPublic(query);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all initiatives (authenticated)' })
  async findAll(@Query() query: InitiativeQueryDto) {
    return this.initiativesService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get initiative by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.initiativesService.findById(BigInt(id));
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new initiative' })
  async create(
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateInitiativeDto,
  ) {
    return this.initiativesService.create(dto, BigInt(req.user.sub));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an initiative' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInitiativeDto,
  ) {
    return this.initiativesService.update(BigInt(id), dto);
  }

  @Post(':id/join')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join an initiative' })
  async join(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
    @Body() dto: JoinInitiativeDto,
  ) {
    return this.initiativesService.join(BigInt(id), BigInt(req.user.sub), dto);
  }

  @Post(':id/leave')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Leave an initiative' })
  async leave(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
  ) {
    return this.initiativesService.leave(BigInt(id), BigInt(req.user.sub));
  }

  @Get(':id/participants')
  @ApiOperation({ summary: 'Get initiative participants' })
  async getParticipants(@Param('id', ParseIntPipe) id: number) {
    return this.initiativesService.getParticipants(BigInt(id));
  }
}