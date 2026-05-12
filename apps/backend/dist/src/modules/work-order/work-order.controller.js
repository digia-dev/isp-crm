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
exports.WorkOrderController = void 0;
const common_1 = require("@nestjs/common");
const work_order_service_1 = require("./work-order.service");
const create_work_order_dto_1 = require("./dto/create-work-order.dto");
const assign_work_order_dto_1 = require("./dto/assign-work-order.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let WorkOrderController = class WorkOrderController {
    workOrderService;
    constructor(workOrderService) {
        this.workOrderService = workOrderService;
    }
    async create(dto, user) {
        const data = await this.workOrderService.create(dto, user.id);
        return {
            success: true,
            message: 'Work Order created successfully',
            data,
        };
    }
    async updateStatus(id, status) {
        const data = await this.workOrderService.updateStatus(id, status);
        return {
            success: true,
            message: 'Work Order status updated successfully',
            data,
        };
    }
    async assign(id, dto) {
        const data = await this.workOrderService.assign(id, dto);
        return {
            success: true,
            message: 'Work Order assigned successfully',
            data,
        };
    }
    async updateChecklist(id, itemId, isChecked, notes) {
        const data = await this.workOrderService.updateChecklist(id, itemId, isChecked, notes);
        return {
            success: true,
            message: 'Checklist item updated successfully',
            data,
        };
    }
    async complete(id, user) {
        const data = await this.workOrderService.complete(id, user.id);
        return {
            success: true,
            message: 'Work Order completed successfully',
            data,
        };
    }
    async findAll() {
        const data = await this.workOrderService.findAll();
        return {
            success: true,
            message: 'Work Orders retrieved successfully',
            data,
        };
    }
    async findOne(id) {
        const data = await this.workOrderService.findOne(id);
        return {
            success: true,
            message: 'Work Order retrieved successfully',
            data,
        };
    }
};
exports.WorkOrderController = WorkOrderController;
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.Permissions)('work-order:create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_work_order_dto_1.CreateWorkOrderDto, Object]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, permissions_decorator_1.Permissions)('work-order:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/assign'),
    (0, permissions_decorator_1.Permissions)('work-order:assign'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, assign_work_order_dto_1.AssignWorkOrderDto]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "assign", null);
__decorate([
    (0, common_1.Patch)(':id/checklist/:itemId'),
    (0, permissions_decorator_1.Permissions)('work-order:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)('is_checked')),
    __param(3, (0, common_1.Body)('notes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Boolean, String]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "updateChecklist", null);
__decorate([
    (0, common_1.Post)(':id/complete'),
    (0, permissions_decorator_1.Permissions)('work-order:update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "complete", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.Permissions)('work-order:read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, permissions_decorator_1.Permissions)('work-order:read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkOrderController.prototype, "findOne", null);
exports.WorkOrderController = WorkOrderController = __decorate([
    (0, common_1.Controller)('v1/work-orders'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [work_order_service_1.WorkOrderService])
], WorkOrderController);
//# sourceMappingURL=work-order.controller.js.map