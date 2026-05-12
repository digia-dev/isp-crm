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
exports.ReportController = void 0;
const common_1 = require("@nestjs/common");
const report_service_1 = require("./report.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const json2csv_1 = require("json2csv");
let ReportController = class ReportController {
    reportService;
    constructor(reportService) {
        this.reportService = reportService;
    }
    async getKpiSummary() {
        const data = await this.reportService.getKpiSummary();
        return { success: true, data };
    }
    async getSalesData() {
        const data = await this.reportService.getSalesPipelineData();
        return { success: true, data };
    }
    async getHelpdeskData() {
        const data = await this.reportService.getHelpdeskSlaCompliance();
        return { success: true, data };
    }
    async getOperationalData() {
        const data = await this.reportService.getOperationalMetrics();
        return { success: true, data };
    }
    async exportSalesCsv(res) {
        const data = await this.reportService.getSalesPipelineData();
        const json2csvParser = new json2csv_1.Parser();
        const csv = json2csvParser.parse(data);
        res.header('Content-Type', 'text/csv');
        res.attachment('sales-pipeline-report.csv');
        return res.send(csv);
    }
};
exports.ReportController = ReportController;
__decorate([
    (0, common_1.Get)('kpi'),
    (0, roles_decorator_1.Roles)('Admin', 'Manager', 'Director'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getKpiSummary", null);
__decorate([
    (0, common_1.Get)('sales'),
    (0, roles_decorator_1.Roles)('Admin', 'Manager', 'Director', 'Sales'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getSalesData", null);
__decorate([
    (0, common_1.Get)('helpdesk'),
    (0, roles_decorator_1.Roles)('Admin', 'Manager', 'Director', 'Helpdesk'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getHelpdeskData", null);
__decorate([
    (0, common_1.Get)('operational'),
    (0, roles_decorator_1.Roles)('Admin', 'Manager', 'Director'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getOperationalData", null);
__decorate([
    (0, common_1.Get)('export/sales/csv'),
    (0, roles_decorator_1.Roles)('Admin', 'Manager', 'Director'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "exportSalesCsv", null);
exports.ReportController = ReportController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('v1/reports'),
    __metadata("design:paramtypes", [report_service_1.ReportService])
], ReportController);
//# sourceMappingURL=report.controller.js.map