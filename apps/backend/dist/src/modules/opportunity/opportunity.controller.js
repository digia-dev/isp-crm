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
exports.OpportunityController = void 0;
const common_1 = require("@nestjs/common");
const opportunity_service_1 = require("./opportunity.service");
const create_opportunity_dto_1 = require("./dto/create-opportunity.dto");
const update_opportunity_dto_1 = require("./dto/update-opportunity.dto");
const update_opportunity_stage_dto_1 = require("./dto/update-opportunity-stage.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let OpportunityController = class OpportunityController {
    opportunityService;
    constructor(opportunityService) {
        this.opportunityService = opportunityService;
    }
    async getAnalytics() {
        const data = await this.opportunityService.getAnalytics();
        return {
            success: true,
            message: 'Pipeline analytics retrieved successfully',
            data,
        };
    }
    async create(dto, user) {
        const data = await this.opportunityService.create(dto, user.id);
        return {
            success: true,
            message: 'Opportunity created successfully',
            data,
        };
    }
    async findAll(customer_id, sales_id, stage) {
        const data = await this.opportunityService.findAll({ customer_id, sales_id, stage });
        return {
            success: true,
            message: 'Opportunities retrieved successfully',
            data,
        };
    }
    async findOne(id) {
        const data = await this.opportunityService.findOne(id);
        return {
            success: true,
            message: 'Opportunity details retrieved successfully',
            data,
        };
    }
    async update(id, dto) {
        const data = await this.opportunityService.update(id, dto);
        return {
            success: true,
            message: 'Opportunity updated successfully',
            data,
        };
    }
    async updateStage(id, dto) {
        const data = await this.opportunityService.updateStage(id, dto);
        return {
            success: true,
            message: 'Opportunity stage updated successfully',
            data,
        };
    }
    async remove(id) {
        await this.opportunityService.remove(id);
        return {
            success: true,
            message: 'Opportunity deleted successfully',
        };
    }
};
exports.OpportunityController = OpportunityController;
__decorate([
    (0, common_1.Get)('analytics'),
    (0, permissions_decorator_1.Permissions)('opportunity:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.Permissions)('opportunity:create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_opportunity_dto_1.CreateOpportunityDto, Object]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.Permissions)('opportunity:read'),
    __param(0, (0, common_1.Query)('customer_id')),
    __param(1, (0, common_1.Query)('sales_id')),
    __param(2, (0, common_1.Query)('stage')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.Permissions)('opportunity:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, permissions_decorator_1.Permissions)('opportunity:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_opportunity_dto_1.UpdateOpportunityDto]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/stage'),
    (0, permissions_decorator_1.Permissions)('opportunity:update_stage'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_opportunity_stage_dto_1.UpdateOpportunityStageDto]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "updateStage", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, permissions_decorator_1.Permissions)('opportunity:delete'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OpportunityController.prototype, "remove", null);
exports.OpportunityController = OpportunityController = __decorate([
    (0, common_1.Controller)('v1/opportunities'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [opportunity_service_1.OpportunityService])
], OpportunityController);
//# sourceMappingURL=opportunity.controller.js.map