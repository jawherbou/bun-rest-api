import { Context, Next } from 'hono';
import type { Permission } from '../types';
import { getAuthContext } from './auth';

/**
 * Authorization middleware factory
 * Creates middleware that checks if the authenticated user has required permissions
 */
export function requirePermission(...permissions: Permission[]) {
  return async (c: Context, next: Next) => {
    const authContext = getAuthContext(c);

    // Check if user has all required permissions
    const hasAllPermissions = permissions.every(permission =>
      authContext.user.permissions.includes(permission)
    );

    if (!hasAllPermissions) {
      return c.json(
        {
          error: 'Forbidden',
          message: `Missing required permissions: ${permissions.join(', ')}`,
          statusCode: 403,
        },
        403
      );
    }

    await next();
  };
}

/**
 * Authorization middleware factory for role-based access
 * Creates middleware that checks if the authenticated user has one of the required roles
 */
export function requireRole(...roles: string[]) {
  return async (c: Context, next: Next) => {
    const authContext = getAuthContext(c);

    if (!roles.includes(authContext.user.role)) {
      return c.json(
        {
          error: 'Forbidden',
          message: `Access denied. Required role: ${roles.join(' or ')}`,
          statusCode: 403,
        },
        403
      );
    }

    await next();
  };
}

/**
 * Check if the authenticated user is the resource owner or has admin access
 */
export function requireOwnerOrAdmin(getOwnerId: (c: Context) => string) {
  return async (c: Context, next: Next) => {
    const authContext = getAuthContext(c);
    const ownerId = getOwnerId(c);

    const isOwner = authContext.user.id === ownerId;
    const isAdmin = authContext.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return c.json(
        {
          error: 'Forbidden',
          message: 'You can only access your own resources',
          statusCode: 403,
        },
        403
      );
    }

    await next();
  };
}