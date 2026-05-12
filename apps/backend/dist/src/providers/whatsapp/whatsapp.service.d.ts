import { ConfigService } from '@nestjs/config';
export interface WaMessage {
    to: string;
    body: string;
}
export interface WaResult {
    success: boolean;
    messageId?: string;
    error?: string;
}
export declare class WhatsappService {
    private config;
    private readonly logger;
    private readonly enabled;
    constructor(config: ConfigService);
    sendMessage(msg: WaMessage): Promise<WaResult>;
}
