import { Hono } from 'hono';
import { config } from './config';
import { logger, notFound } from './middleware/error';
import auth from './routes/auth';
import users from './routes/users';
import posts from './routes/posts';
import { ValidationError } from './utils/validation';

// Initialize Hono app
const app = new Hono();

// Global error handler using Hono's onError
app.onError((err, c) => {
  console.error('Error:', err);

  // Handle validation errors
  if (err instanceof ValidationError) {
    return c.json(
      {
        error: 'Validation Error',
        message: err.message,
        statusCode: 400,
      },
      400
    );
  }

  // Handle other known errors
  if (err instanceof Error) {
    const statusCode = 500;
    return c.json(
      {
        error: 'Internal Server Error',
        message: config.environment === 'development'
          ? err.message
          : 'An unexpected error occurred',
        statusCode,
        ...(config.environment === 'development' && { stack: err.stack }),
      },
      statusCode
    );
  }

  // Handle unknown errors
  return c.json(
    {
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
      statusCode: 500,
    },
    500
  );
});

// Global middleware
app.use('*', logger);

// Health check endpoint
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.environment,
  });
});

// API routes
app.route('/auth', auth);
app.route('/users', users);
app.route('/posts', posts);

// 404 handler
app.notFound(notFound);

// Start server
console.log(`🚀 Server starting on port ${config.port}`);
console.log(`📝 Environment: ${config.environment}`);
console.log(`🔒 JWT Secret: ${config.jwtSecret === 'your-secret-key-change-in-production' ? '⚠️  WARNING: Using default secret!' : '✓ Custom secret set'}`);
console.log('\n📋 Sample credentials:');
console.log('  Admin:  admin@example.com / hashed_password_123');
console.log('  Editor: editor@example.com / hashed_password_123');
console.log('  Viewer: viewer@example.com / hashed_password_123');
console.log('\n🌐 Available endpoints:');
console.log('  GET    /health');
console.log('  POST   /auth/register');
console.log('  POST   /auth/login');
console.log('  GET    /users');
console.log('  GET    /users/me');
console.log('  GET    /users/:id');
console.log('  DELETE /users/:id');
console.log('  GET    /users/admin/stats');
console.log('  GET    /posts');
console.log('  GET    /posts/:id');
console.log('  POST   /posts');
console.log('  PUT    /posts/:id');
console.log('  DELETE /posts/:id');

export default {
  port: config.port,
  fetch: app.fetch,
};