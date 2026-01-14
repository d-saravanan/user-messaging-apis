# Express Prisma Messaging Application Guide

This guide provides comprehensive instructions for setting up, running, and testing the Express.js messaging application with Prisma, PostgreSQL, and JWT authentication.

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [API Documentation](#api-documentation)
7. [Testing](#testing)
8. [Project Structure](#project-structure)

---

## Project Overview

This is a RESTful API for a messaging system built with:
- **Express.js** - Web framework
- **Prisma** - Type-safe ORM
- **PostgreSQL** - Database
- **TypeScript** - Type safety
- **JWT** - Authentication
- **Vitest** - Testing framework

### Features
- User registration and authentication
- User groups management
- Direct messages between users
- Group messages
- Message read status tracking
- Comprehensive API with pagination
- Full test coverage (unit + integration)

### Data Model

**Entities:**
- **User** - Individual users in the system
- **UserGroup** - Groups that contain multiple users
- **UserGroupMapping** - Many-to-many relationship between users and groups
- **Message** - Messages sent to users or groups

**Relationships:**
- A user can belong to multiple groups
- A group can have multiple users
- A message can be sent to either a user OR a group
- Users receive messages directly or through group membership

---

## Prerequisites

Before starting, ensure you have:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v14 or higher)
- **Git** (optional)

---

## Installation

### 1. Install Dependencies

```bash
npm install
```

This installs all production and development dependencies including:
- Express, Prisma, bcrypt, jsonwebtoken
- TypeScript, Vitest, testing utilities
- Middleware (helmet, cors, compression, etc.)

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/messaging_app"
TEST_DATABASE_URL="postgresql://username:password@localhost:5432/messaging_app_test"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server
NODE_ENV="development"
PORT=3000

# Logging
LOG_LEVEL="info"
```

**Important:** 
- Change `JWT_SECRET` to a strong, random string in production
- Use separate databases for development and testing
- Never commit `.env` to version control

---

## Database Setup

### 1. Create PostgreSQL Databases

```bash
# Connect to PostgreSQL
psql -U postgres

# Create databases
CREATE DATABASE messaging_app;
CREATE DATABASE messaging_app_test;

# Exit
\q
```

### 2. Generate Prisma Client

```bash
npm run prisma:generate
```

This generates the type-safe Prisma Client based on your schema.

### 3. Run Migrations

```bash
npm run prisma:migrate
```

This creates the database tables according to the Prisma schema.

### 4. Seed the Database (Optional)

```bash
npm run prisma:seed
```

This populates the database with sample data:
- 3 sample users (alice, bob, charlie)
- 2 sample groups
- Sample messages

**Sample Credentials:**
- Email: `alice@example.com` | Password: `password123`
- Email: `bob@example.com` | Password: `password123`
- Email: `charlie@example.com` | Password: `password123`

### 5. Open Prisma Studio (Optional)

```bash
npm run prisma:studio
```

Opens a visual database browser at http://localhost:5555

---

## Running the Application

### Development Mode

```bash
npm run dev
```

Starts the server with hot-reloading using `tsx watch`.

- Server runs at: `http://localhost:3000`
- API base URL: `http://localhost:3000/api`
- Health check: `http://localhost:3000/health`

### Production Mode

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

---

## API Documentation

### Base URL

All API endpoints are prefixed with `/api`.

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### Authentication

**Register a new user**
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response includes JWT token:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "email": "user@example.com", "name": "John Doe" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Get current user**
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Users

**Get all users**
```http
GET /api/users?page=1&limit=10
Authorization: Bearer <token>
```

**Get user by ID**
```http
GET /api/users/:id
Authorization: Bearer <token>
```

**Update user**
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com"
}
```

**Delete user**
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

**Get user's groups**
```http
GET /api/users/:id/groups
Authorization: Bearer <token>
```

#### User Groups

**Create a group**
```http
POST /api/groups
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Development Team",
  "description": "Software developers"
}
```

**Get all groups**
```http
GET /api/groups?page=1&limit=10
Authorization: Bearer <token>
```

**Get group by ID**
```http
GET /api/groups/:id?includeMembers=true
Authorization: Bearer <token>
```

**Update group**
```http
PUT /api/groups/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description"
}
```

**Delete group**
```http
DELETE /api/groups/:id
Authorization: Bearer <token>
```

**Add member to group**
```http
POST /api/groups/:id/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": 2
}
```

**Remove member from group**
```http
DELETE /api/groups/:id/members/:userId
Authorization: Bearer <token>
```

**Get group members**
```http
GET /api/groups/:id/members
Authorization: Bearer <token>
```

**Get group messages**
```http
GET /api/groups/:groupId/messages?page=1&limit=10
Authorization: Bearer <token>
```

#### Messages

**Send a message**

Direct message to user:
```http
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Hello",
  "content": "This is a direct message",
  "recipientId": 2
}
```

Group message:
```http
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Team Update",
  "content": "Message to the entire group",
  "groupId": 1
}
```

**Get inbox (received messages)**
```http
GET /api/messages?page=1&limit=10&unreadOnly=false
Authorization: Bearer <token>
```

**Get sent messages**
```http
GET /api/messages/sent?page=1&limit=10
Authorization: Bearer <token>
```

**Get unread count**
```http
GET /api/messages/unread/count
Authorization: Bearer <token>
```

**Get message by ID**
```http
GET /api/messages/:id
Authorization: Bearer <token>
```

**Mark message as read**
```http
PATCH /api/messages/:id/read
Authorization: Bearer <token>
```

**Delete message**
```http
DELETE /api/messages/:id
Authorization: Bearer <token>
```

### Response Format

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Testing

### Run All Tests

```bash
npm test
```

Runs tests in watch mode. Tests automatically re-run when files change.

### Run Tests Once

```bash
npm run test:run
```

### Run with Coverage

```bash
npm run test:coverage
```

Generates coverage report in `coverage/` directory.

### Test Structure

**Unit Tests** (`test/unit/`)
- Test individual functions and classes
- Use mocked dependencies
- Fast execution
- Example: `user.service.test.ts`

**Integration Tests** (`test/integration/`)
- Test complete flows with real database
- Test entity relationships
- Example: `message.integration.test.ts`

### Writing Tests

Example unit test with mocking:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { mockDeep } from 'vitest-mock-extended'
import { PrismaClient } from '@prisma/client'

const prismaMock = mockDeep<PrismaClient>()

describe('UserService', () => {
  it('should create user', async () => {
    prismaMock.user.create.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      name: 'Test'
    })
    
    const result = await userService.register(data)
    expect(result).toHaveProperty('user')
  })
})
```

Example integration test:
```typescript
import { describe, it, expect } from 'vitest'
import { prisma } from '../setup'

describe('Message Integration', () => {
  it('should send message', async () => {
    const user = await prisma.user.create({ data: { ... } })
    const message = await prisma.message.create({ data: { ... } })
    
    expect(message.senderId).toBe(user.id)
  })
})
```

---

## Project Structure

```
prisma-docs/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.ts   # Prisma client setup
│   │   └── env.ts        # Environment variables
│   ├── controllers/      # Route handlers
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── userGroup.controller.ts
│   │   └── message.controller.ts
│   ├── middleware/       # Express middleware
│   │   ├── auth.ts       # JWT authentication
│   │   └── errorHandler.ts
│   ├── routes/           # Route definitions
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── userGroup.routes.ts
│   │   └── message.routes.ts
│   ├── services/         # Business logic
│   │   ├── user.service.ts
│   │   ├── userGroup.service.ts
│   │   └── message.service.ts
│   ├── utils/            # Utility functions
│   │   ├── jwt.ts        # JWT utilities
│   │   ├── logger.ts     # Winston logger
│   │   └── validation.ts # Zod validation
│   ├── app.ts            # Express app setup
│   └── index.ts          # Server entry point
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Database seeder
├── test/
│   ├── setup.ts          # Test configuration
│   ├── unit/             # Unit tests
│   └── integration/      # Integration tests
├── .env.example          # Environment template
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README files...
```

### Key Components

**Services Layer**
- Contains business logic
- Interacts with Prisma Client
- Throws AppError for error handling
- Independent of HTTP layer

**Controllers Layer**
- Handles HTTP requests/responses
- Validates input using Zod
- Calls service methods
- Returns formatted JSON responses

**Middleware**
- Authentication (JWT verification)
- Error handling (centralized)
- Validation (request data)
- Security (helmet, cors, rate limiting)

**Routes**
- Define API endpoints
- Apply middleware
- Connect controllers

---

## Common Tasks

### Generate JWT Token for Testing

Use jwt.io or create a token programmatically:

```typescript
import jwt from 'jsonwebtoken'

const token = jwt.sign(
  { userId: 1, email: 'user@example.com' },
  process.env.JWT_SECRET!,
  { expiresIn: '7d' }
)
```

### View Database

```bash
# Using Prisma Studio
npm run prisma:studio

# Using psql
psql -U postgres -d messaging_app
```

### Reset Database

```bash
# Warning: Deletes all data
npx prisma migrate reset
```

### Format Code

```bash
npm run format
```

### Lint Code

```bash
npm run lint
```

---

## Troubleshooting

### Database Connection Issues

**Error: Can't reach database server**
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env`
- Ensure database exists

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process or change PORT in .env
```

### Prisma Client Out of Sync

```bash
npm run prisma:generate
```

### Test Database Issues

```bash
# Create test database
createdb messaging_app_test

# Run migrations on test DB
DATABASE_URL="postgresql://..." npx prisma db push
```

---

## Next Steps

1. Review the [BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md) for Prisma and Vitest basics
2. Study [INTERMEDIATE_GUIDE.md](./INTERMEDIATE_GUIDE.md) for advanced patterns
3. Explore [ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md) for optimization techniques
4. Check [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) before deploying

---

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com)
- [Vitest Documentation](https://vitest.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [JWT.io](https://jwt.io)

---

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the learning guides
3. Check Prisma and Express documentation
4. Review test files for usage examples
