import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, user, url, body } = req;

    // Only log mutations
    if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      return next.handle();
    }

    // Determine Action
    let action = 'UNKNOWN';
    if (method === 'POST') action = 'CREATE';
    if (method === 'PATCH' || method === 'PUT') action = 'UPDATE';
    if (method === 'DELETE') action = 'DELETE';

    // Determine Entity from URL (e.g. /v1/settings -> Settings)
    const entityMatches = url.match(/\/v1\/([^\/\?]+)/);
    const entityName = entityMatches ? entityMatches[1] : 'Unknown';
    const entity = entityName.charAt(0).toUpperCase() + entityName.slice(1);

    return next.handle().pipe(
      tap(async (data) => {
        // If user is not present (e.g., login route), we might not log it, or log as system
        if (user && user.id) {
          try {
            // Attempt to capture old_value if passed through the response, otherwise undefined
            const old_value = data?.meta?.old_value !== undefined ? data.meta.old_value : undefined;
            
            // For CREATE and UPDATE, the new_value is typically the request body or the response data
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
          } catch (error) {
            console.error('Failed to create audit log:', error);
          }
        }
      }),
    );
  }
}
