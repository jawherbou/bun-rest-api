import type { User, Role } from '../types';
import { getPermissionsForRole } from '../config';

/**
 * In-memory data store
 * In production, this would be replaced with a real database
 */

export interface Post {
  id: string;
  title: string;
  content: string;
  published: boolean;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Storage
const users = new Map<string, User & { password: string }>();
const posts = new Map<string, Post>();

// Initialize with sample data
function initializeData() {
  const hashedPassword = 'hashed_password_123'; // In production, use proper hashing

  // Admin user
  users.set('1', {
    id: '1',
    email: 'admin@example.com',
    password: hashedPassword,
    role: 'admin',
    permissions: getPermissionsForRole('admin'),
    createdAt: new Date(),
  });

  // Editor user
  users.set('2', {
    id: '2',
    email: 'editor@example.com',
    password: hashedPassword,
    role: 'editor',
    permissions: getPermissionsForRole('editor'),
    createdAt: new Date(),
  });

  // Viewer user
  users.set('3', {
    id: '3',
    email: 'viewer@example.com',
    password: hashedPassword,
    role: 'viewer',
    permissions: getPermissionsForRole('viewer'),
    createdAt: new Date(),
  });

  // Sample posts
  posts.set('1', {
    id: '1',
    title: 'Introduction to Bun',
    content: 'Bun is a fast all-in-one JavaScript runtime...',
    published: true,
    authorId: '1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  });

  posts.set('2', {
    id: '2',
    title: 'Building APIs with Hono',
    content: 'Hono is a lightweight web framework...',
    published: true,
    authorId: '2',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  });

  posts.set('3', {
    id: '3',
    title: 'Draft Post',
    content: 'This is a draft post...',
    published: false,
    authorId: '1',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
  });
}

initializeData();

// User operations
export const userStore = {
  findByEmail(email: string): (User & { password: string }) | undefined {
    return Array.from(users.values()).find(u => u.email === email);
  },

  findById(id: string): (User & { password: string }) | undefined {
    return users.get(id);
  },

  create(email: string, password: string, role: Role = 'viewer'): User {
    const id = crypto.randomUUID();
    const user: User & { password: string } = {
      id,
      email,
      password, // In production, hash this
      role,
      permissions: getPermissionsForRole(role),
      createdAt: new Date(),
    };
    users.set(id, user);
    return user;
  },

  getAll(): User[] {
    return Array.from(users.values()).map(({ password, ...user }) => user);
  },

  delete(id: string): boolean {
    return users.delete(id);
  },
};

// Post operations
export const postStore = {
  findById(id: string): Post | undefined {
    return posts.get(id);
  },

  getAll(includeUnpublished = false): Post[] {
    const allPosts = Array.from(posts.values());
    return includeUnpublished
      ? allPosts
      : allPosts.filter(p => p.published);
  },

  create(title: string, content: string, authorId: string, published = false): Post {
    const id = crypto.randomUUID();
    const post: Post = {
      id,
      title,
      content,
      published,
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    posts.set(id, post);
    return post;
  },

  update(id: string, updates: Partial<Omit<Post, 'id' | 'authorId' | 'createdAt'>>): Post | null {
    const post = posts.get(id);
    if (!post) {
      return null;
    }

    const updated: Post = {
      ...post,
      ...updates,
      updatedAt: new Date(),
    };
    posts.set(id, updated);
    return updated;
  },

  delete(id: string): boolean {
    return posts.delete(id);
  },
};