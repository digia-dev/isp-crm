import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';

@Catch(ZodValidationException)
export class ZodValidationFilter implements ExceptionFilter {
  catch(exception: ZodValidationException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const zodError: any = exception.getZodError();

    response.status(400).json({
      success: false,

      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: zodError.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      },
    });
  }
}
