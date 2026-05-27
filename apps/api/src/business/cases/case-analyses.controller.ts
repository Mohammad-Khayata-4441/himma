import { Controller, Get, Post, Param, Body, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CaseAnalysisService } from './case-analysis.service';
import { CreateAnalysisDto } from './case-analysis.service';

@ApiTags('Case Analysis')
@ApiBearerAuth()
@Controller('cases/:caseId/analyses')
export class CaseAnalysesController {
  constructor(private readonly analysisService: CaseAnalysisService) {}

  @Get()
  @ApiOperation({ summary: 'Get analyses for a case' })
  async findAll(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.analysisService.findByCaseId(BigInt(caseId));
  }

  @Get('latest')
  @ApiOperation({ summary: 'Get latest analysis for a case' })
  async findLatest(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.analysisService.getLatest(BigInt(caseId));
  }

  @Post()
  @ApiOperation({ summary: 'Create an analysis for a case' })
  async create(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Body() dto: CreateAnalysisDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.analysisService.create(BigInt(caseId), dto, BigInt(req.user.sub));
  }
}