import { Module } from '@nestjs/common';
import { RolesController } from './roles.controller';
import { PrismaService } from '../../database/prisma.service';

@Module({
  controllers: [RolesController],
  providers: [PrismaService],
})
export class RolesModule {}
