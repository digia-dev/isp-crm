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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../database/prisma.service");
let AuditLogInterceptor = class AuditLogInterceptor {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    intercept(context, next) {
        const req = context.switchToHttp().getRequest();
        const { method, user, url, body } = req;
        if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
            return next.handle();
        }
        let action = 'UNKNOWN';
        if (method === 'POST')
            action = 'CREATE';
        if (method === 'PATCH' || method === 'PUT')
            action = 'UPDATE';
        if (method === 'DELETE')
            action = 'DELETE';
        const entityMatches = url.match(/\/v1\/([^\/\?]+)/);
        const entityName = entityMatches ? entityMatches[1] : 'Unknown';
        const entity = entityName.charAt(0).toUpperCase() + entityName.slice(1);
        return next.handle().pipe((0, operators_1.tap)(async (data) => {
            if (user && user.id) {
                try {
                    const old_value = data?.meta?.old_value !== undefined ? data.meta.old_value : undefined;
                    let new_value = undefined;
                    if (action === 'CREATE' || action === 'UPDATE') {
                        new_value = data?.data !== undefined ? data.data : body;
                    }
                    await this.prisma.auditLog.create({
                        data: {
                            user_id: user.id,
                            action,
                            entity,
                            old_value,
                            new_value,
                        },
                    });
                }
                catch (error) {
                    console.error('Failed to create audit log:', error);
                }
            }
        }));
    }
};
exports.AuditLogInterceptor = AuditLogInterceptor;
exports.AuditLogInterceptor = AuditLogInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditLogInterceptor);
//# sourceMappingURL=audit-log.interceptor.js.map