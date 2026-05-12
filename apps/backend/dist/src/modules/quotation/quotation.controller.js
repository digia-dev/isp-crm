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
exports.QuotationController = void 0;
const common_1 = require("@nestjs/common");
const quotation_service_1 = require("./quotation.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const permissions_decorator_1 = require("../../common/decorators/permissions.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const approval_dto_1 = require("./dto/approval.dto");
const create_quotation_dto_1 = require("./dto/create-quotation.dto");
let QuotationController = class QuotationController {
    quotationService;
    constructor(quotationService) {
        this.quotationService = quotationService;
    }
    async create(dto, user) {
        const quotation = await this.quotationService.create(dto, user.id);
        return {
            success: true,
            message: 'Quotation created successfully',
            data: quotation,
        };
    }
    async findAll(customer_id, opportunity_id) {
        const quotations = await this.quotationService.findAll({ customer_id, opportunity_id });
        return {
            success: true,
            message: 'Quotations retrieved successfully',
            data: quotations,
        };
    }
    async generatePdf(id) {
        const result = await this.quotationService.generatePdf(id);
        return {
            success: true,
            message: 'Quotation PDF generated and stored successfully',
            data: result,
        };
    }
    async submit(id) {
        const quotation = await this.quotationService.submitForApproval(id);
        return {
            success: true,
            message: 'Quotation submitted for approval',
            data: quotation,
        };
    }
    async approve(id, user, dto) {
        const quotation = await this.quotationService.approve(id, user.id, dto.notes);
        return {
            success: true,
            message: 'Quotation approved',
            data: quotation,
        };
    }
    async reject(id, user, dto) {
        const quotation = await this.quotationService.reject(id, user.id, dto.notes);
        return {
            success: true,
            message: 'Quotation rejected',
            data: quotation,
        };
    }
};
exports.QuotationController = QuotationController;
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.Permissions)('quotation:create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_quotation_dto_1.CreateQuotationDto, Object]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.Permissions)('quotation:read'),
    __param(0, (0, common_1.Query)('customer_id')),
    __param(1, (0, common_1.Query)('opportunity_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(':id/generate'),
    (0, permissions_decorator_1.Permissions)('quotation:generate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "generatePdf", null);
__decorate([
    (0, common_1.Patch)(':id/submit'),
    (0, permissions_decorator_1.Permissions)('quotation:update'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "submit", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, permissions_decorator_1.Permissions)('quotation:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, approval_dto_1.ApproveQuotationDto]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, permissions_decorator_1.Permissions)('quotation:approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, approval_dto_1.RejectQuotationDto]),
    __metadata("design:returntype", Promise)
], QuotationController.prototype, "reject", null);
exports.QuotationController = QuotationController = __decorate([
    (0, common_1.Controller)('quotations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [quotation_service_1.QuotationService])
], QuotationController);
//# sourceMappingURL=quotation.controller.js.map