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
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { CasesService } from './cases.service';
import {
  CreateCaseDto,
  UpdateCaseDto,
  ChangeCaseStatusDto,
  CaseQueryDto,
} from './dto/case.dto';
import { Public } from '@shared/decorators/public.decorator';

@ApiTags('Cases')
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'List public cases' })
  @ApiResponse({ status: 200, description: 'Paginated list of public cases' })
  async findPublicCases(@Query() query: CaseQueryDto) {
    return this.casesService.findPublicCases(query);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all cases (authenticated)' })
  @ApiResponse({ status: 200, description: 'Paginated list of cases' })
  async findAll(@Query() query: CaseQueryDto) {
    return this.casesService.findAll(query);
  }

  @Get('mine')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List current user cases' })
  @ApiResponse({ status: 200, description: 'Paginated list of user cases' })
  async findMine(
    @Request() req: { user: { sub: string } },
    @Query() query: CaseQueryDto,
  ) {
    return this.casesService.findByUser(BigInt(req.user.sub), query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get case by ID' })
  @ApiResponse({ status: 200, description: 'Case details' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.casesService.findById(BigInt(id), true);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new case' })
  @ApiResponse({ status: 201, description: 'Case created' })
  async create(
    @Request() req: { user: { sub: string } },
    @Body() dto: CreateCaseDto,
  ) {
    return this.casesService.create(dto, BigInt(req.user.sub));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update own case (only in open status)' })
  @ApiResponse({ status: 200, description: 'Case updated' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string } },
    @Body() dto: UpdateCaseDto,
  ) {
    return this.casesService.update(BigInt(id), BigInt(req.user.sub), dto);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change case status (authority/admin)' })
  @ApiResponse({ status: 200, description: 'Status changed' })
  async changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { sub: string; role: string } },
    @Body() dto: ChangeCaseStatusDto,
  ) {
    const authorityId = req.user.role === 'admin' ? null : null;
    return this.casesService.changeStatus(
      BigInt(id),
      BigInt(req.user.sub),
      authorityId,
      dto.status as any,
      dto.content,
      dto.rejectionReason,
    );
  }

  @Patch(':id/assign/:authorityId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Assign case to an authority' })
  @ApiResponse({ status: 200, description: 'Authority assigned' })
  async assignAuthority(
    @Param('id', ParseIntPipe) id: number,
    @Param('authorityId', ParseIntPipe) authorityId: number,
  ) {
    return this.casesService.assignAuthority(BigInt(id), BigInt(authorityId));
  }
}