import { Context, Next } from 'hono';
import type { AuthContext } from '../types';
import { extractBearerToken, verifyToken } from '../utils/token';
import { userStore } from '../store';

/**
 * Extend Hono's context to include our auth context
 */
declare module 'hono' {
  interface ContextVariableMap {
    authContext: AuthContext;
  }
}

/**
 * Authentication middleware
 * Verifies the token and attaches user context to the request
 */
export async function authenticate(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization');
  const token = extractBearerToken(authHeader);

  if (!token) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header',
        statusCode: 401,
      },
      401
    );
  }

  const authToken = await verifyToken(token);

  if (!authToken) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Invalid or expired token',
        statusCode: 401,
      },
      401
    );
  }

  // Fetch user from store
  const user = userStore.findById(authToken.userId);

  if (!user) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'User not found',
        statusCode: 401,
      },
      401
    );
  }

  // Remove password from user object
  const { password, ...userWithoutPassword } = user;

  // Set auth context
  c.set('authContext', {
    user: userWithoutPassword,
    token,
  });

  await next();
}

/**
 * Get authenticated user from context
 */
export function getAuthContext(c: Context): AuthContext {
  const authContext = c.get('authContext');
  if (!authContext) {
    throw new Error('Auth context not found. Ensure authenticate middleware is used.');
  }
  return authContext;
}