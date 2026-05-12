import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'Internal server error';
    let details: any = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        // If the exception already follows our format (e.g. from ValidationPipe), use it directly
        if ('success' in exceptionResponse && 'error' in exceptionResponse) {
          return response.status(status).json(exceptionResponse);
        }

        // Handle standard NestJS HttpException object
        const resObj = exceptionResponse as any;
        message = resObj.message || exception.message;
        
        // Map HTTP status to custom error codes
        if (status === HttpStatus.BAD_REQUEST) code = 'BAD_REQUEST';
        else if (status === HttpStatus.UNAUTHORIZED) code = 'UNAUTHENTICATED';
        else if (status === HttpStatus.FORBIDDEN) code = 'UNAUTHORIZED';
        else if (status === HttpStatus.NOT_FOUND) code = 'NOT_FOUND';
        else code = resObj.error?.toUpperCase().replace(/\s+/g, '_') || 'HTTP_ERROR';
      } else {
        message = exceptionResponse as string || exception.message;
        code = 'HTTP_ERROR';
      }
    } else if (exception instanceof Error) {
      // Unhandled exceptions (500)
      this.logger.error(`Uncaught Exception: ${exception.message}`, exception.stack);
      // In production, keep standard 500 message. 
      // stack trace is inherently hidden as we don't include it in the response payload.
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
}
