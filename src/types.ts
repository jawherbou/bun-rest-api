// Core type definitions for authorization system

export type Permission =
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'posts:read'
  | 'posts:write'
  | 'posts:delete'
  | 'admin:access';

export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  email: string;
  role: Role;
  permissions: Permission[];
  createdAt: Date;
}

export interface AuthToken {
  userId: string;
  role: Role;
  permissions: Permission[];
  issuedAt: number;
  expiresAt: number;
}

export interface AuthContext {
  user: User;
  token: string;
}

// Request validation schemas
export interface CreateUserRequest {
  email: string;
  password: string;
  role?: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  published?: boolean;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  published?: boolean;
}

// Response types
export interface AuthResponse {
  token: string;
  user: Omit<User, 'permissions'>;
  expiresIn: number;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}