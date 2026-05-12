import { Module } from '@nestjs/common';
import { QuotationService } from './quotation.service';
import { QuotationController } from './quotation.controller';
import { PrismaModule } from '../../database/prisma.module';
import { NotificationModule } from '../notification/notification.module';
import { StorageService } from '../../providers/storage/storage.service';

@Module({
  imports: [PrismaModule, NotificationModule],
  controllers: [QuotationController],
  providers: [QuotationService, StorageService],
  exports: [QuotationService],
})
export class QuotationModule {}
