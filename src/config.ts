import type { Permission, Role } from './types';

// Configuration
export const config = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  tokenExpirySeconds: 3600, // 1 hour
  environment: process.env.NODE_ENV || 'development',
} as const;

// Role-based permission mapping
export const rolePermissions: Record<Role, Permission[]> = {
  admin: [
    'users:read',
    'users:write',
    'users:delete',
    'posts:read',
    'posts:write',
    'posts:delete',
    'admin:access',
  ],
  editor: [
    'users:read',
    'posts:read',
    'posts:write',
    'posts:delete',
  ],
  viewer: [
    'users:read',
    'posts:read',
  ],
};

// Get permissions for a role
export function getPermissionsForRole(role: Role): Permission[] {
  return rolePermissions[role];
}

// Check if a role has a specific permission
export function roleHasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}