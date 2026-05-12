"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var WhatsappService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let WhatsappService = WhatsappService_1 = class WhatsappService {
    config;
    logger = new common_1.Logger(WhatsappService_1.name);
    enabled;
    constructor(config) {
        this.config = config;
        this.enabled = !!this.config.get('WA_API_URL');
    }
    async sendMessage(msg) {
        if (!this.enabled) {
            this.logger.debug('WhatsApp provider not configured — skipping.');
            return { success: false, error: 'Provider not configured' };
        }
        const apiUrl = this.config.get('WA_API_URL');
        const apiKey = this.config.get('WA_API_KEY', '');
        const from = this.config.get('WA_FROM_NUMBER', '');
        try {
            const response = await axios_1.default.post(apiUrl, { from, to: msg.to, body: msg.body }, {
                headers: { Authorization: `Bearer ${apiKey}` },
                timeout: 8_000,
            });
            const messageId = response.data?.sid || response.data?.messageId || response.data?.id;
            this.logger.log(`WhatsApp sent to ${msg.to} | id=${messageId}`);
            return { success: true, messageId };
        }
        catch (err) {
            const errMsg = err?.response?.data?.message || err?.message;
            this.logger.error(`WhatsApp send failed to ${msg.to}: ${errMsg}`);
            return { success: false, error: errMsg };
        }
    }
};
exports.WhatsappService = WhatsappService;
exports.WhatsappService = WhatsappService = WhatsappService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WhatsappService);
//# sourceMappingURL=whatsapp.service.js.map