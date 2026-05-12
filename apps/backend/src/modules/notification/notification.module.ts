import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { NotificationGateway } from './notification.gateway';
import { PrismaModule } from '../../database/prisma.module';
import { MailService } from '../../providers/mail/mail.service';
import { MailTemplateService } from '../../providers/mail/mail-template.service';
import { WhatsappService } from '../../providers/whatsapp/whatsapp.service';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') || 'default-secret-key',
      }),
    }),
  ],
  providers: [
    NotificationService,
    NotificationController,
    NotificationGateway,
    MailService,
    MailTemplateService,
    WhatsappService,
  ],
  controllers: [NotificationController],
  exports: [NotificationService, NotificationGateway],
})
export class NotificationModule {}
