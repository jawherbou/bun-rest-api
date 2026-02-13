import { Hono } from 'hono';
import type { AuthResponse } from '../types';
import { validateCreateUser, validateLogin } from '../utils/validation';
import { createToken } from '../utils/token';
import { userStore } from '../store';

const auth = new Hono();

/**
 * POST /auth/register
 * Register a new user
 */
auth.post('/register', async (c) => {
  const body = await c.req.json();
  const { email, password, role } = validateCreateUser(body);


  // Check if user already exists
  const existingUser = userStore.findByEmail(email);
  if (existingUser) {
    return c.json(
      {
        error: 'Conflict',
        message: 'User with this email already exists',
        statusCode: 409,
      },
      409
    );
  }

  // Create user (in production, hash the password)
  const user = userStore.create(email, password, role);

  // Generate token
  const token = await createToken(user);

  const response: AuthResponse = {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
    expiresIn: 3600,
  };

  return c.json(response, 201);
});

/**
 * POST /auth/login
 * Login with email and password
 */
auth.post('/login', async (c) => {
  const body = await c.req.json();
  const { email, password } = validateLogin(body);

  // Find user
  const user = userStore.findByEmail(email);
  if (!user) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Invalid credentials',
        statusCode: 401,
      },
      401
    );
  }

  // Verify password (in production, use proper password comparison)
  if (user.password !== password) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Invalid credentials',
        statusCode: 401,
      },
      401
    );
  }

  // Generate token
  const token = await createToken(user);

  const response: AuthResponse = {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
    expiresIn: 3600,
  };

  return c.json(response);
});

export default auth;