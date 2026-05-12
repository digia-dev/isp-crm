"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BastModule = void 0;
const common_1 = require("@nestjs/common");
const bast_service_1 = require("./bast.service");
const bast_controller_1 = require("./bast.controller");
const prisma_module_1 = require("../../database/prisma.module");
const storage_service_1 = require("../../providers/storage/storage.service");
const notification_module_1 = require("../notification/notification.module");
let BastModule = class BastModule {
};
exports.BastModule = BastModule;
exports.BastModule = BastModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, notification_module_1.NotificationModule],
        controllers: [bast_controller_1.BastController],
        providers: [bast_service_1.BastService, storage_service_1.StorageService],
        exports: [bast_service_1.BastService],
    })
], BastModule);
//# sourceMappingURL=bast.module.js.map