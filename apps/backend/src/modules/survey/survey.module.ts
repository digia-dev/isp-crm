import { Module } from '@nestjs/common';
import { SurveyService } from './survey.service';
import { SurveyController } from './survey.controller';
import { PrismaModule } from '../../database/prisma.module';
import { StorageService } from '../../providers/storage/storage.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, NotificationModule],
  controllers: [SurveyController],
  providers: [SurveyService, StorageService],
  exports: [SurveyService],
})
export class SurveyModule {}
