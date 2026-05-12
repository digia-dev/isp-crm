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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SurveyController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const survey_service_1 = require("./survey.service");
const schedule_survey_dto_1 = require("./dto/schedule-survey.dto");
const submit_survey_dto_1 = require("./dto/submit-survey.dto");
const update_feasibility_dto_1 = require("./dto/update-feasibility.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let SurveyController = class SurveyController {
    surveyService;
    constructor(surveyService) {
        this.surveyService = surveyService;
    }
    async schedule(dto) {
        const data = await this.surveyService.schedule(dto);
        return {
            success: true,
            message: 'Survey scheduled successfully',
            data,
        };
    }
    async submit(id, dto, files) {
        const data = await this.surveyService.submit(id, dto, files);
        return {
            success: true,
            message: 'Survey submitted successfully',
            data,
        };
    }
    async findOne(id) {
        const data = await this.surveyService.findOne(id);
        return {
            success: true,
            message: 'Survey retrieved successfully',
            data,
        };
    }
    async approve(id, user, notes) {
        const data = await this.surveyService.approve(id, user.id, notes);
        return {
            success: true,
            message: 'Survey approved and Work Order generated',
            data,
        };
    }
    async reject(id, user, notes) {
        const data = await this.surveyService.reject(id, user.id, notes);
        return {
            success: true,
            message: 'Survey rejected',
            data,
        };
    }
    async updateFeasibility(id, dto) {
        const data = await this.surveyService.updateFeasibility(id, dto);
        return {
            success: true,
            message: 'Survey feasibility updated successfully',
            data,
        };
    }
};
exports.SurveyController = SurveyController;
__decorate([
    (0, common_1.Post)('schedule'),
    (0, permissions_decorator_1.Permissions)('survey:create'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schedule_survey_dto_1.ScheduleSurveyDto]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "schedule", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, permissions_decorator_1.Permissions)('survey:update'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('photos', 5, {
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, submit_survey_dto_1.SubmitSurveyDto, Array]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "submit", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.Permissions)('survey:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/approve'),
    (0, permissions_decorator_1.Permissions)('survey:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)('notes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':id/reject'),
    (0, permissions_decorator_1.Permissions)('survey:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)('notes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "reject", null);
__decorate([
    (0, common_1.Patch)(':id/feasibility'),
    (0, permissions_decorator_1.Permissions)('survey:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_feasibility_dto_1.UpdateFeasibilityDto]),
    __metadata("design:returntype", Promise)
], SurveyController.prototype, "updateFeasibility", null);
exports.SurveyController = SurveyController = __decorate([
    (0, common_1.Controller)('v1/surveys'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [survey_service_1.SurveyService])
], SurveyController);
//# sourceMappingURL=survey.controller.js.map