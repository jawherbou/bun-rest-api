import { Hono } from 'hono';
import { authenticate, getAuthContext } from '../middleware/auth';
import { requirePermission, requireOwnerOrAdmin } from '../middleware/authorization';
import { validateCreatePost, validateUpdatePost } from '../utils/validation';
import { postStore } from '../store';

const posts = new Hono();

// All post routes require authentication
posts.use('*', authenticate);

/**
 * GET /posts
 * List all posts (requires posts:read permission)
 * Viewers see only published posts, editors/admins see all
 */
posts.get('/', requirePermission('posts:read'), (c) => {
  const authContext = getAuthContext(c);

  // Editors and admins can see unpublished posts
  const canSeeUnpublished = authContext.user.permissions.includes('posts:write');
  const allPosts = postStore.getAll(canSeeUnpublished);

  return c.json({
    posts: allPosts,
    count: allPosts.length,
  });
});

/**
 * GET /posts/:id
 * Get a specific post (requires posts:read permission)
 */
posts.get('/:id', requirePermission('posts:read'), (c) => {
  const id = c.req.param('id');
  const post = postStore.findById(id);

  if (!post) {
    return c.json(
      {
        error: 'Not Found',
        message: 'Post not found',
        statusCode: 404,
      },
      404
    );
  }

  const authContext = getAuthContext(c);
  const canSeeUnpublished = authContext.user.permissions.includes('posts:write');

  // Check if user can view unpublished posts
  if (!post.published && !canSeeUnpublished) {
    return c.json(
      {
        error: 'Not Found',
        message: 'Post not found',
        statusCode: 404,
      },
      404
    );
  }

  return c.json({ post });
});

/**
 * POST /posts
 * Create a new post (requires posts:write permission)
 */
posts.post('/', requirePermission('posts:write'), async (c) => {
  const body = await c.req.json();
  const { title, content, published } = validateCreatePost(body);

  const authContext = getAuthContext(c);
  const post = postStore.create(title, content, authContext.user.id, published);

  return c.json({ post }, 201);
});

/**
 * PUT /posts/:id
 * Update a post (requires posts:write permission + ownership or admin)
 */
posts.put(
  '/:id',
  requirePermission('posts:write'),
  requireOwnerOrAdmin((c) => {
    const id = c.req.param('id');
    const post = postStore.findById(id);
    return post?.authorId || '';
  }),
  async (c) => {
    const id = c.req.param('id');
    const body = await c.req.json();
    const updates = validateUpdatePost(body);

    const post = postStore.findById(id);
    if (!post) {
      return c.json(
        {
          error: 'Not Found',
          message: 'Post not found',
          statusCode: 404,
        },
        404
      );
    }

    const updated = postStore.update(id, updates);

    return c.json({ post: updated });
  }
);

/**
 * DELETE /posts/:id
 * Delete a post (requires posts:delete permission + ownership or admin)
 */
posts.delete(
  '/:id',
  requirePermission('posts:delete'),
  requireOwnerOrAdmin((c) => {
    const id = c.req.param('id');
    const post = postStore.findById(id);
    return post?.authorId || '';
  }),
  (c) => {
    const id = c.req.param('id');
    const deleted = postStore.delete(id);

    if (!deleted) {
      return c.json(
        {
          error: 'Not Found',
          message: 'Post not found',
          statusCode: 404,
        },
        404
      );
    }

    return c.json({
      message: 'Post deleted successfully',
    });
  }
);

export default posts;