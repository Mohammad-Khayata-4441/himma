import { Module } from '@nestjs/common';
import { CasesController } from './cases.controller';
import { CasesService } from './cases.service';
import { CaseAnalysisService } from './case-analysis.service';
import { CaseAnalysesController } from './case-analyses.controller';
import { CaseVerificationsService } from './case-verifications.service';
import { CaseVerificationsController } from './case-verifications.controller';
import { CaseRequirementsService } from './case-requirements.service';
import { CaseRequirementsController } from './case-requirements.controller';
import { CaseUpdatesService } from './case-updates.service';
import { CaseUpdatesController } from './case-updates.controller';

@Module({
  controllers: [
    CasesController,
    CaseAnalysesController,
    CaseVerificationsController,
    CaseRequirementsController,
    CaseUpdatesController,
  ],
  providers: [
    CasesService,
    CaseAnalysisService,
    CaseVerificationsService,
    CaseRequirementsService,
    CaseUpdatesService,
  ],
  exports: [
    CasesService,
    CaseAnalysisService,
    CaseVerificationsService,
    CaseRequirementsService,
    CaseUpdatesService,
  ],
})
export class CasesModule {}