import type { CreateUserRequest, LoginRequest, CreatePostRequest, UpdatePostRequest } from '../types';

/**
 * Validation error class
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Email validation
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate create user request
 */
export function validateCreateUser(data: unknown): CreateUserRequest {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Request body must be an object');
  }

  const { email, password, role } = data as Record<string, unknown>;

  if (!email || typeof email !== 'string') {
    throw new ValidationError('Email is required and must be a string');
  }

  if (!isValidEmail(email)) {
    throw new ValidationError('Invalid email format');
  }

  if (!password || typeof password !== 'string') {
    throw new ValidationError('Password is required and must be a string');
  }

  if (password.length < 8) {
    throw new ValidationError('Password must be at least 8 characters');
  }

  if (role && !['admin', 'editor', 'viewer'].includes(role as string)) {
    throw new ValidationError('Role must be one of: admin, editor, viewer');
  }

  return {
    email,
    password,
    role: (role as 'admin' | 'editor' | 'viewer') || 'viewer',
  };
}

/**
 * Validate login request
 */
export function validateLogin(data: unknown): LoginRequest {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Request body must be an object');
  }

  const { email, password } = data as Record<string, unknown>;

  if (!email || typeof email !== 'string') {
    throw new ValidationError('Email is required and must be a string');
  }

  if (!password || typeof password !== 'string') {
    throw new ValidationError('Password is required and must be a string');
  }

  return { email, password };
}

/**
 * Validate create post request
 */
export function validateCreatePost(data: unknown): CreatePostRequest {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Request body must be an object');
  }

  const { title, content, published } = data as Record<string, unknown>;

  if (!title || typeof title !== 'string') {
    throw new ValidationError('Title is required and must be a string');
  }

  if (title.length < 3 || title.length > 200) {
    throw new ValidationError('Title must be between 3 and 200 characters');
  }

  if (!content || typeof content !== 'string') {
    throw new ValidationError('Content is required and must be a string');
  }

  if (content.length < 10) {
    throw new ValidationError('Content must be at least 10 characters');
  }

  if (published !== undefined && typeof published !== 'boolean') {
    throw new ValidationError('Published must be a boolean');
  }

  return {
    title,
    content,
    published: published ?? false,
  };
}

/**
 * Validate update post request
 */
export function validateUpdatePost(data: unknown): UpdatePostRequest {
  if (!data || typeof data !== 'object') {
    throw new ValidationError('Request body must be an object');
  }

  const { title, content, published } = data as Record<string, unknown>;

  if (title !== undefined) {
    if (typeof title !== 'string') {
      throw new ValidationError('Title must be a string');
    }
    if (title.length < 3 || title.length > 200) {
      throw new ValidationError('Title must be between 3 and 200 characters');
    }
  }

  if (content !== undefined) {
    if (typeof content !== 'string') {
      throw new ValidationError('Content must be a string');
    }
    if (content.length < 10) {
      throw new ValidationError('Content must be at least 10 characters');
    }
  }

  if (published !== undefined && typeof published !== 'boolean') {
    throw new ValidationError('Published must be a boolean');
  }

  const updates: UpdatePostRequest = {};
  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;
  if (published !== undefined) updates.published = published;

  if (Object.keys(updates).length === 0) {
    throw new ValidationError('At least one field must be provided for update');
  }

  return updates;
}