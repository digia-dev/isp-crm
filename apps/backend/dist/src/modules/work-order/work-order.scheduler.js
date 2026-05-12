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
var WorkOrderScheduler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrderScheduler = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../database/prisma.service");
const notification_service_1 = require("../notification/notification.service");
let WorkOrderScheduler = WorkOrderScheduler_1 = class WorkOrderScheduler {
    prisma;
    notificationService;
    logger = new common_1.Logger(WorkOrderScheduler_1.name);
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async handleOverdueWorkOrders() {
        this.logger.log('Checking for overdue Work Orders...');
        const now = new Date();
        const overdueWOs = await this.prisma.workOrder.findMany({
            where: {
                status: { notIn: ['DONE', 'CANCELLED'] },
                scheduled_date: { lt: now },
            },
            include: {
                assigned_user: true,
                assigned_NOC: true,
            },
        });
        for (const wo of overdueWOs) {
            this.logger.warn(`Work Order ${wo.wo_number} is overdue!`);
            const recipientId = wo.assigned_user_id;
            if (recipientId) {
                await this.notificationService.createInAppNotification(recipientId, 'OVERDUE_WORK_ORDER', `Work Order ${wo.wo_number} is overdue. Please update the status or reschedule.`, wo.id);
            }
        }
    }
};
exports.WorkOrderScheduler = WorkOrderScheduler;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkOrderScheduler.prototype, "handleOverdueWorkOrders", null);
exports.WorkOrderScheduler = WorkOrderScheduler = WorkOrderScheduler_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], WorkOrderScheduler);
//# sourceMappingURL=work-order.scheduler.js.map