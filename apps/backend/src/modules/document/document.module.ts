import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentController } from './document.controller';
import { PrismaModule } from '../../database/prisma.module';
import { StorageService } from '../../providers/storage/storage.service';

@Module({
  imports: [PrismaModule],
  controllers: [DocumentController],
  providers: [DocumentService, StorageService],
  exports: [DocumentService],
})
export class DocumentModule {}
