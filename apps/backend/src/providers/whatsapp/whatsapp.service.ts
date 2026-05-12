import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface WaMessage {
  to: string; // E.164 phone number, e.g. "+62812xxxxxxx"
  body: string;
}

export interface WaResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * T-071: Optional WhatsApp service wrapper.
 * Sends messages via a configurable HTTP provider (default: Twilio WhatsApp API).
 * Returns { success: false } when the provider is unconfigured or fails,
 * allowing callers to fall back to email transparently.
 */
@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly enabled: boolean;

  constructor(private config: ConfigService) {
    // Feature is only active when WA_API_URL is set
    this.enabled = !!this.config.get<string>('WA_API_URL');
  }

  async sendMessage(msg: WaMessage): Promise<WaResult> {
    if (!this.enabled) {
      this.logger.debug('WhatsApp provider not configured — skipping.');
      return { success: false, error: 'Provider not configured' };
    }

    const apiUrl = this.config.get<string>('WA_API_URL')!;
    const apiKey = this.config.get<string>('WA_API_KEY', '');
    const from = this.config.get<string>('WA_FROM_NUMBER', '');

    try {
      const response = await axios.post(
        apiUrl,
        { from, to: msg.to, body: msg.body },
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          timeout: 8_000,
        },
      );

      const messageId: string =
        response.data?.sid || response.data?.messageId || response.data?.id;

      this.logger.log(`WhatsApp sent to ${msg.to} | id=${messageId}`);
      return { success: true, messageId };
    } catch (err: any) {
      const errMsg: string = err?.response?.data?.message || err?.message;
      this.logger.error(`WhatsApp send failed to ${msg.to}: ${errMsg}`);
      return { success: false, error: errMsg };
    }
  }
}
