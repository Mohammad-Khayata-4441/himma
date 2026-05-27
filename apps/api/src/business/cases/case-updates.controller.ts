import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CaseUpdatesService } from './case-updates.service';

@ApiTags('Case Updates')
@ApiBearerAuth()
@Controller('cases/:caseId/updates')
export class CaseUpdatesController {
  constructor(private readonly updatesService: CaseUpdatesService) {}

  @Get()
  @ApiOperation({ summary: 'Get updates/timeline for a case' })
  async findAll(@Param('caseId', ParseIntPipe) caseId: number) {
    return this.updatesService.findByCaseId(BigInt(caseId));
  }
}