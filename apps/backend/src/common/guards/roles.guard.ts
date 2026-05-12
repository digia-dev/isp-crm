import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No restrictions applied
    if (!requiredPermissions && !requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.role) throw new ForbiddenException('User or role not found');

    // Super-admin bypass
    const userPermissions = (user.role.permissions as string[]) ?? [];
    if (userPermissions.includes('*')) return true;

    // Role-name check
    if (requiredRoles?.length) {
      const roleName: string = user.role.name ?? '';
      const hasRole = requiredRoles.some(
        (r) => roleName.toLowerCase() === r.toLowerCase(),
      );
      if (!hasRole) throw new ForbiddenException('Insufficient role');
    }

    // Permission-string check
    if (requiredPermissions?.length) {
      const hasPermission = requiredPermissions.every((p) =>
        userPermissions.includes(p),
      );
      if (!hasPermission) throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
