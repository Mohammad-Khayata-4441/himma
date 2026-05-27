import { Controller, Get, Post, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CaseRequirementsService, CreateRequirementDto, BulkUpdateRequirementsDto } from './case-requirements.service';

@ApiTags('Case Requirements')
@ApiBearerAuth()
@Controller('cases/:caseId/requirements')
export class CaseRequirementsController {
  constructor(private readonly requirementsService: CaseRequirementsService) {}

  @Get()
  @ApiOperation({ summary: 'Get requirements for a case' })
  async findAll(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.requirementsService.findByCaseId(BigInt(caseId));
  }

  @Post()
  @ApiOperation({ summary: 'Add a requirement to a case' })
  async add(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Body() dto: CreateRequirementDto,
  ) {
    return this.requirementsService.addRequirement(BigInt(caseId), dto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk replace requirements for a case' })
  async bulkUpdate(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Body() dto: BulkUpdateRequirementsDto,
  ) {
    return this.requirementsService.bulkUpdate(BigInt(caseId), dto);
  }

  @Delete(':requirementId')
  @ApiOperation({ summary: 'Remove a requirement from a case' })
  async remove(
    @Param('caseId', ParseIntPipe) caseId: number,
    @Param('requirementId', ParseIntPipe) requirementId: number,
  ) {
    return this.requirementsService.removeRequirement(BigInt(caseId), BigInt(requirementId));
  }
}