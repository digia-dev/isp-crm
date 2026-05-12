"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCampaignDto = exports.CreateCampaignSchema = void 0;
const nestjs_zod_1 = require("nestjs-zod");
const z_1 = require("nestjs-zod/z");
exports.CreateCampaignSchema = z_1.z.object({
    name: z_1.z.string().min(3).max(200),
    objective: z_1.z.string().optional(),
    target_audience: z_1.z.any().optional(),
    start_date: z_1.z.string().datetime().optional(),
    end_date: z_1.z.string().datetime().optional(),
    budget: z_1.z.number().nonnegative().optional(),
    channel: z_1.z.enum(['EMAIL', 'WHATSAPP', 'SOCIAL_MEDIA', 'EVENT', 'REFERRAL', 'OTHER']).default('EMAIL'),
    status: z_1.z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']).default('DRAFT'),
    content_template: z_1.z.string().optional(),
});
class CreateCampaignDto extends (0, nestjs_zod_1.createZodDto)(exports.CreateCampaignSchema) {
}
exports.CreateCampaignDto = CreateCampaignDto;
//# sourceMappingURL=create-campaign.dto.js.map