import { Context, Next } from 'hono';

/**
 * Request logging middleware
 */
export async function logger(c: Context, next: Next) {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;

  console.log(`${method} ${path} - ${status} - ${duration}ms`);
}

/**
 * 404 handler
 */
export function notFound(c: Context) {
  return c.json(
    {
      error: 'Not Found',
      message: 'The requested resource was not found',
      statusCode: 404,
    },
    404
  );
}