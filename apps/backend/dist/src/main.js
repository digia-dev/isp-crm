"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const nestjs_pino_1 = require("nestjs-pino");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app_module_1 = require("./app.module");
const zod_validation_filter_1 = require("./common/filters/zod-validation.filter");
const global_exception_filter_1 = require("./common/filters/global-exception.filter");
const nestjs_zod_1 = require("nestjs-zod");
const helmet_1 = __importDefault(require("helmet"));
const config_1 = require("@nestjs/config");
const redis_io_adapter_1 = require("./common/adapters/redis-io.adapter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true });
    app.useLogger(app.get(nestjs_pino_1.Logger));
    app.use((0, cookie_parser_1.default)());
    app.use((0, helmet_1.default)());
    app.enableCors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true,
    });
    const configService = app.get(config_1.ConfigService);
    const redisIoAdapter = new redis_io_adapter_1.RedisIoAdapter(app);
    await redisIoAdapter.connectToRedis(configService);
    app.useWebSocketAdapter(redisIoAdapter);
    app.useGlobalPipes(new nestjs_zod_1.ZodValidationPipe());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        exceptionFactory: (errors) => {
            const formattedErrors = errors.map((err) => ({
                field: err.property,
                message: Object.values(err.constraints || {}).join(', '),
            }));
            return new common_1.BadRequestException({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                    details: formattedErrors,
                },
            });
        },
    }));
    app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter(), new zod_validation_filter_1.ZodValidationFilter());
    app.setGlobalPrefix('v1');
    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map