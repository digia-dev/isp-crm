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
exports.BastController = void 0;
const common_1 = require("@nestjs/common");
const bast_service_1 = require("./bast.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let BastController = class BastController {
    bastService;
    constructor(bastService) {
        this.bastService = bastService;
    }
    async createFromWo(woId, user) {
        const data = await this.bastService.createDraft(woId, user.id);
        return {
            success: true,
            message: 'BAST draft created successfully',
            data,
        };
    }
    async submit(id) {
        const data = await this.bastService.submitForReview(id);
        return { success: true, message: 'BAST submitted for review', data };
    }
    async updateTechnicalDetails(id, body) {
        const data = await this.bastService.updateTechnicalDetails(id, body);
        return { success: true, message: 'Technical details updated', data };
    }
    async approve(id, user) {
        const data = await this.bastService.approve(id, user.id);
        return { success: true, message: 'BAST approved', data };
    }
    async reject(id, user, notes) {
        const data = await this.bastService.reject(id, user.id, notes);
        return { success: true, message: 'BAST rejected for revision', data };
    }
    async saveSignature(id, type, signature, user) {
        const data = await this.bastService.saveSignature(id, type, signature, user.id);
        return { success: true, message: 'Signature saved successfully', data };
    }
    async complete(id, user) {
        const data = await this.bastService.complete(id, user.id);
        return { success: true, message: 'BAST completed and Customer activated', data };
    }
    async findAll() {
        const data = await this.bastService.findAll();
        return {
            success: true,
            message: 'BASTs retrieved successfully',
            data,
        };
    }
    async findOne(id) {
        const data = await this.bastService.findOne(id);
        return {
            success: true,
            message: 'BAST retrieved successfully',
            data,
        };
    }
};
exports.BastController = BastController;
__decorate([
    (0, common_1.Post)('from-wo/:woId'),
    (0, permissions_decorator_1.Permissions)('bast:create'),
    __param(0, (0, common_1.Param)('woId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "createFromWo", null);
__decorate([
    (0, common_1.Patch)(':id/submit'),
    (0, permissions_decorator_1.Permissions)('bast:update'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "submit", null);
__decorate([
    (0, common_1.Patch)(':id/technical-details'),
    (0, permissions_decorator_1.Permissions)('bast:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "updateTechnicalDetails", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, permissions_decorator_1.Permissions)('bast:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, permissions_decorator_1.Permissions)('bast:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)('notes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "reject", null);
__decorate([
    (0, common_1.Post)(':id/signature'),
    (0, permissions_decorator_1.Permissions)('bast:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('type')),
    __param(2, (0, common_1.Body)('signature')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "saveSignature", null);
__decorate([
    (0, common_1.Patch)(':id/complete'),
    (0, permissions_decorator_1.Permissions)('bast:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "complete", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.Permissions)('bast:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BastController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.Permissions)('bast:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BastController.prototype, "findOne", null);
exports.BastController = BastController = __decorate([
    (0, common_1.Controller)('v1/basts'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [bast_service_1.BastService])
], BastController);
//# sourceMappingURL=bast.controller.js.map