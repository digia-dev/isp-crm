import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('SENDGRID_API_KEY');
    if (apiKey) {
      sgMail.setApiKey(apiKey);
    } else {
      this.logger.warn('SENDGRID_API_KEY is not set. Email dispatch may fail.');
    }
  }

  async sendMail(to: string, subject: string, html: string, attachments?: any[]) {
    try {
      const msg = {
        to,
        from: this.configService.get('SMTP_FROM', 'noreply@example.com'),
        subject,
        html,
        attachments,
      };
      await sgMail.send(msg);
      this.logger.log(`Email sent to ${to}: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error.response?.body || error.stack);
      // In dev, we don't want to crash if SMTP is not available
      if (process.env.NODE_ENV === 'production') throw error;
    }
  }
}
