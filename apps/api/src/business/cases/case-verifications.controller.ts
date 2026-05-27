import { Controller, Get, Post, Param, Body, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CaseVerificationsService, CreateVerificationDto } from './case-verifications.service';

@ApiTags('Case Verifications')
@ApiBearerAuth()
@Controller('cases/:caseId/verifications')
export class CaseVerificationsController {
  constructor(private readonly verificationsService: CaseVerificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get verifications for a case' })
  async findAll(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.verificationsService.findByCaseId(BigInt(caseId));
  }

  @Post()
  @ApiOperation({ summary: 'Create a verification for a case' })
  async create(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Body() dto: CreateVerificationDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.verificationsService.create(BigInt(caseId), dto, BigInt(req.user.sub));
  }
}