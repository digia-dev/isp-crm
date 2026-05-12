"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let code = 'INTERNAL_SERVER_ERROR';
        let message = 'Internal server error';
        let details = undefined;
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                if ('success' in exceptionResponse && 'error' in exceptionResponse) {
                    return response.status(status).json(exceptionResponse);
                }
                const resObj = exceptionResponse;
                message = resObj.message || exception.message;
                if (status === common_1.HttpStatus.BAD_REQUEST)
                    code = 'BAD_REQUEST';
                else if (status === common_1.HttpStatus.UNAUTHORIZED)
                    code = 'UNAUTHENTICATED';
                else if (status === common_1.HttpStatus.FORBIDDEN)
                    code = 'UNAUTHORIZED';
                else if (status === common_1.HttpStatus.NOT_FOUND)
                    code = 'NOT_FOUND';
                else
                    code = resObj.error?.toUpperCase().replace(/\s+/g, '_') || 'HTTP_ERROR';
            }
            else {
                message = exceptionResponse || exception.message;
                code = 'HTTP_ERROR';
            }
        }
        else if (exception instanceof Error) {
            this.logger.error(`Uncaught Exception: ${exception.message}`, exception.stack);
        }
        response.status(status).json({
            success: false,
            error: {
                code,
                message,
                ...(details && { details }),
            },
        });
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map