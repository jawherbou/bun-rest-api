# Bun + Hono + TypeScript Authorization API

A REST API demonstrating clean authorization patterns using Bun, TypeScript, and Hono. This project showcases token-based authentication, role-based access control (RBAC), permission-based authorization, and type-safe request validation.

A simple project for the purpose of learning bun and Hono.


## Architecture

### Authorization Flow

```
Request → Logger → Error Handler → Route
                                      ↓
                              Authenticate (verify token)
                                      ↓
                              Set Auth Context
                                      ↓
                              Authorize (check permissions)
                                      ↓
                              Business Logic
```

### Key Components

1. **Authentication Middleware** (`src/middleware/auth.ts`)
   - Validates bearer tokens
   - Attaches user context to requests
   - Uses Web Crypto API for token verification

2. **Authorization Middleware** (`src/middleware/authorization.ts`)
   - `requirePermission()` - Permission-based access control
   - `requireRole()` - Role-based access control
   - `requireOwnerOrAdmin()` - Resource ownership checks

3. **Token System** (`src/utils/token.ts`)
   - HMAC-SHA256 signed tokens
   - Automatic expiration handling
   - Web standard APIs only

4. **Validation Layer** (`src/utils/validation.ts`)
   - Type-safe request validation
   - Custom validation error handling
   - Clear error messages

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) installed on your system

### Installation

```bash
# Install dependencies
bun install

# Run in development mode (with auto-reload)
bun run dev

# Run in production mode
bun start

# Type check
bun run typecheck
```

The server will start on `http://localhost:3000`

## API Documentation

### Authentication

#### Register a new user
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123",
  "role": "viewer"  // optional: admin, editor, viewer (default: viewer)
}

Response: 201 Created
{
  "token": "eyJ...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "viewer",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "expiresIn": 3600
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "hashed_password_123"
}

Response: 200 OK
{
  "token": "eyJ...",
  "user": { ... },
  "expiresIn": 3600
}
```

### Users Endpoints

All user endpoints require authentication. Add the token to the Authorization header:

```bash
Authorization: Bearer <your-token>
```

#### Get current user
```bash
GET /users/me

Response: 200 OK
{
  "user": {
    "id": "1",
    "email": "admin@example.com",
    "role": "admin",
    "permissions": ["users:read", "users:write", ...],
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### List all users
```bash
GET /users
Requires: users:read permission

Response: 200 OK
{
  "users": [...],
  "count": 3
}
```

#### Get specific user
```bash
GET /users/:id
Requires: users:read permission

Response: 200 OK
{
  "user": { ... }
}
```

#### Delete user
```bash
DELETE /users/:id
Requires: users:delete permission

Response: 200 OK
{
  "message": "User deleted successfully"
}
```

#### Get admin statistics
```bash
GET /users/admin/stats
Requires: admin role

Response: 200 OK
{
  "stats": {
    "totalUsers": 3,
    "byRole": {
      "admin": 1,
      "editor": 1,
      "viewer": 1
    }
  }
}
```

### Posts Endpoints

#### List all posts
```bash
GET /posts
Requires: posts:read permission

# Viewers see only published posts
# Editors/Admins see all posts

Response: 200 OK
{
  "posts": [...],
  "count": 3
}
```

#### Get specific post
```bash
GET /posts/:id
Requires: posts:read permission

Response: 200 OK
{
  "post": {
    "id": "1",
    "title": "Introduction to Bun",
    "content": "...",
    "published": true,
    "authorId": "1",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Create post
```bash
POST /posts
Requires: posts:write permission
Content-Type: application/json

{
  "title": "My New Post",
  "content": "This is the content of my post...",
  "published": true  // optional, default: false
}

Response: 201 Created
{
  "post": { ... }
}
```

#### Update post
```bash
PUT /posts/:id
Requires: posts:write permission + ownership or admin role
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "published": true
}

Response: 200 OK
{
  "post": { ... }
}
```

#### Delete post
```bash
DELETE /posts/:id
Requires: posts:delete permission + ownership or admin role

Response: 200 OK
{
  "message": "Post deleted successfully"
}
```

### Health Check

```bash
GET /health

Response: 200 OK
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

## Roles and Permissions

### Role Hierarchy

| Role   | Permissions |
|--------|-------------|
| Admin  | All permissions including `admin:access` |
| Editor | `users:read`, `posts:read`, `posts:write`, `posts:delete` |
| Viewer | `users:read`, `posts:read` |

### Permission Types

- `users:read` - View user information
- `users:write` - Create/update users
- `users:delete` - Delete users
- `posts:read` - View posts
- `posts:write` - Create/update posts
- `posts:delete` - Delete posts
- `admin:access` - Access admin-only features

## Sample Data

The API comes with pre-seeded sample data:

**Users:**
- Admin: `admin@example.com` / `hashed_password_123`
- Editor: `editor@example.com` / `hashed_password_123`
- Viewer: `viewer@example.com` / `hashed_password_123`

**Posts:**
- 3 sample posts (2 published, 1 draft)

## Testing with cURL

### 1. Login as admin
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"hashed_password_123"}'
```

### 2. Use the token from step 1
```bash
TOKEN="your-token-here"

# Get current user
curl http://localhost:3000/users/me \
  -H "Authorization: Bearer $TOKEN"

# List all posts
curl http://localhost:3000/posts \
  -H "Authorization: Bearer $TOKEN"

# Create a post
curl -X POST http://localhost:3000/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Post","content":"This is my post content","published":true}'
```

## Project Structure

```
.
├── src/
│   ├── config.ts              # Configuration and role permissions
│   ├── types.ts               # TypeScript type definitions
│   ├── index.ts               # Main application entry point
│   ├── middleware/
│   │   ├── auth.ts            # Authentication middleware
│   │   ├── authorization.ts   # Authorization middleware
│   │   └── error.ts           # Error handling middleware
│   ├── routes/
│   │   ├── auth.ts            # Authentication routes
│   │   ├── users.ts           # User management routes
│   │   └── posts.ts           # Post management routes
│   ├── store/
│   │   └── index.ts           # In-memory data store
│   └── utils/
│       ├── token.ts           # Token creation and verification
│       └── validation.ts      # Request validation
├── package.json
├── tsconfig.json
└── README.md
```