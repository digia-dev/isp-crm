import { Module } from '@nestjs/common';
import { BastService } from './bast.service';
import { BastController } from './bast.controller';
import { PrismaModule } from '../../database/prisma.module';
import { StorageService } from '../../providers/storage/storage.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, NotificationModule],
  controllers: [BastController],
  providers: [BastService, StorageService],
  exports: [BastService],
})
export class BastModule {}
