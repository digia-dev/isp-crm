"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketModule = void 0;
const common_1 = require("@nestjs/common");
const ticket_service_1 = require("./ticket.service");
const ticket_controller_1 = require("./ticket.controller");
const sla_worker_1 = require("./sla.worker");
const prisma_module_1 = require("../../database/prisma.module");
const sla_module_1 = require("../sla/sla.module");
const notification_module_1 = require("../notification/notification.module");
let TicketModule = class TicketModule {
};
exports.TicketModule = TicketModule;
exports.TicketModule = TicketModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, sla_module_1.SlaModule, notification_module_1.NotificationModule],
        providers: [ticket_service_1.TicketService, sla_worker_1.SlaWorker],
        controllers: [ticket_controller_1.TicketController],
        exports: [ticket_service_1.TicketService],
    })
], TicketModule);
//# sourceMappingURL=ticket.module.js.map