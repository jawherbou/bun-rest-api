import { Hono } from 'hono';
import { authenticate, getAuthContext } from '../middleware/auth';
import { requirePermission, requireRole } from '../middleware/authorization';
import { userStore } from '../store';

const users = new Hono();

// All user routes require authentication
users.use('*', authenticate);

/**
 * GET /users
 * List all users (requires users:read permission)
 */
users.get('/', requirePermission('users:read'), (c) => {
  const allUsers = userStore.getAll();

  return c.json({
    users: allUsers,
    count: allUsers.length,
  });
});

/**
 * GET /users/me
 * Get current authenticated user
 */
users.get('/me', (c) => {
  const authContext = getAuthContext(c);

  return c.json({
    user: authContext.user,
  });
});

/**
 * GET /users/:id
 * Get a specific user (requires users:read permission)
 */
users.get('/:id', requirePermission('users:read'), (c) => {
  const id = c.req.param('id');
  const user = userStore.findById(id);

  if (!user) {
    return c.json(
      {
        error: 'Not Found',
        message: 'User not found',
        statusCode: 404,
      },
      404
    );
  }

  const { password, ...userWithoutPassword } = user;

  return c.json({ user: userWithoutPassword });
});

/**
 * DELETE /users/:id
 * Delete a user (requires users:delete permission)
 */
users.delete('/:id', requirePermission('users:delete'), (c) => {
  const id = c.req.param('id');
  const authContext = getAuthContext(c);

  // Prevent users from deleting themselves
  if (id === authContext.user.id) {
    return c.json(
      {
        error: 'Bad Request',
        message: 'You cannot delete your own account',
        statusCode: 400,
      },
      400
    );
  }

  const deleted = userStore.delete(id);

  if (!deleted) {
    return c.json(
      {
        error: 'Not Found',
        message: 'User not found',
        statusCode: 404,
      },
      404
    );
  }

  return c.json({
    message: 'User deleted successfully',
  });
});

/**
 * GET /users/admin/stats
 * Get admin statistics (requires admin role)
 */
users.get('/admin/stats', requireRole('admin'), (c) => {
  const allUsers = userStore.getAll();

  const stats = {
    totalUsers: allUsers.length,
    byRole: {
      admin: allUsers.filter(u => u.role === 'admin').length,
      editor: allUsers.filter(u => u.role === 'editor').length,
      viewer: allUsers.filter(u => u.role === 'viewer').length,
    },
  };

  return c.json({ stats });
});

export default users;