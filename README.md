# Express.js Messaging Application with Prisma & Vitest

A production-ready RESTful API for a messaging system built with Express.js, Prisma ORM, PostgreSQL, TypeScript, and comprehensive testing using Vitest.

## 🚀 Features

- **User Management**: Registration, authentication, and profile management
- **User Groups**: Create and manage user groups with member management
- **Messaging System**: Send direct messages to users or group messages
- **JWT Authentication**: Secure token-based authentication
- **Message Tracking**: Track message read status and unread counts
- **Comprehensive API**: Full CRUD operations with pagination
- **Type-Safe**: Full TypeScript implementation with strict mode
- **Testing**: Unit and integration tests with 80%+ coverage
- **Production Ready**: Security, logging, monitoring, and error handling

## 📚 Documentation

This project includes comprehensive documentation for different expertise levels:

### Learning Resources
- **[BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md)** - Prisma & Vitest fundamentals with examples
- **[INTERMEDIATE_GUIDE.md](./INTERMEDIATE_GUIDE.md)** - Advanced queries, relations, and testing patterns
- **[ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md)** - Performance optimization, transactions, and advanced testing

### Application Guides
- **[APPLICATION_GUIDE.md](./APPLICATION_GUIDE.md)** - Complete setup and API documentation
- **[PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)** - Production deployment checklist

## 🏗️ Tech Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM for database operations
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Testing
- **Vitest** - Fast unit test framework
- **vitest-mock-extended** - Deep mocking utilities
- **supertest** - API testing

### Security & Middleware
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting
- **Compression** - Response compression
- **Morgan** - HTTP request logging

### Development Tools
- **tsx** - TypeScript execution
- **Winston** - Logging
- **Zod** - Schema validation
- **Prettier** - Code formatting
- **ESLint** - Code linting

## 🚦 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd prisma-docs

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials and JWT secret

# Setup database
npm run prisma:generate
npm run prisma:migrate

# Seed sample data (optional)
npm run prisma:seed

# Start development server
npm run dev
```

Server will be running at `http://localhost:3000`

### Quick Test

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests once
npm run test:run
```

## 📖 API Overview

### Base URL
```
http://localhost:3000/api
```

### Authentication

**Register**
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

Returns JWT token for authenticated requests:
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "email": "user@example.com", "name": "John Doe" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Main Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/users` | Get all users | Yes |
| GET | `/api/users/:id` | Get user by ID | Yes |
| PUT | `/api/users/:id` | Update user | Yes |
| DELETE | `/api/users/:id` | Delete user | Yes |
| POST | `/api/groups` | Create group | Yes |
| GET | `/api/groups` | Get all groups | Yes |
| GET | `/api/groups/:id` | Get group by ID | Yes |
| POST | `/api/groups/:id/members` | Add member to group | Yes |
| DELETE | `/api/groups/:id/members/:userId` | Remove member | Yes |
| POST | `/api/messages` | Send message | Yes |
| GET | `/api/messages` | Get inbox | Yes |
| GET | `/api/messages/sent` | Get sent messages | Yes |
| PATCH | `/api/messages/:id/read` | Mark as read | Yes |
| DELETE | `/api/messages/:id` | Delete message | Yes |

For complete API documentation, see [APPLICATION_GUIDE.md](./APPLICATION_GUIDE.md).

## 🗄️ Database Schema

```
User
├── id (PK)
├── email (unique)
├── password (hashed)
├── name
├── isActive
└── timestamps

UserGroup
├── id (PK)
├── name
├── description
└── timestamps

UserGroupMapping
├── id (PK)
├── userId (FK → User)
├── groupId (FK → UserGroup)
└── joinedAt

Message
├── id (PK)
├── subject
├── content
├── isRead
├── senderId (FK → User)
├── recipientId (FK → User, nullable)
├── groupId (FK → UserGroup, nullable)
└── timestamps
```

**Note**: A message has either `recipientId` (direct message) OR `groupId` (group message), but not both.

## 🧪 Testing

The project includes comprehensive test coverage:

### Unit Tests
- Mock database operations
- Test business logic in isolation
- Fast execution
- Located in `test/unit/`

### Integration Tests
- Use real database (test database)
- Test complete flows
- Verify relationships and constraints
- Located in `test/integration/`

### Running Tests

```bash
# Watch mode (recommended for development)
npm test

# Run once
npm run test:run

# With coverage report
npm run test:coverage

# With UI
npm run test:ui
```

### Example Test Output
```
✓ test/unit/user.service.test.ts (4)
  ✓ UserService - Unit Tests (4)
    ✓ register (2)
      ✓ should register a new user successfully
      ✓ should throw error if email already exists
    ✓ getUserById (2)
      ✓ should return user when found
      ✓ should throw error when user not found

✓ test/integration/message.integration.test.ts (8)
  ✓ Message Service - Integration Tests (8)
    ✓ Direct Messages (3)
    ✓ Group Messages (3)
    ✓ Cascade Deletion (2)

Test Files  2 passed (2)
Tests  12 passed (12)
Coverage  85.32%
```

## 📁 Project Structure

```
prisma-docs/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.ts   # Prisma client singleton
│   │   └── env.ts        # Environment variable validation
│   ├── controllers/      # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── userGroup.controller.ts
│   │   └── message.controller.ts
│   ├── middleware/       # Express middleware
│   │   ├── auth.ts       # JWT authentication
│   │   └── errorHandler.ts
│   ├── routes/           # API routes
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── userGroup.routes.ts
│   │   └── message.routes.ts
│   ├── services/         # Business logic
│   │   ├── user.service.ts
│   │   ├── userGroup.service.ts
│   │   └── message.service.ts
│   ├── utils/            # Utility functions
│   │   ├── jwt.ts
│   │   ├── logger.ts
│   │   └── validation.ts
│   ├── app.ts            # Express app configuration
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
├── BEGINNER_GUIDE.md
├── INTERMEDIATE_GUIDE.md
├── ADVANCED_GUIDE.md
├── APPLICATION_GUIDE.md
├── PRODUCTION_CHECKLIST.md
└── README.md
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with salt rounds
- **Input Validation** - Zod schema validation
- **Rate Limiting** - Prevent abuse
- **Security Headers** - Helmet.js
- **CORS** - Configurable origins
- **SQL Injection Protection** - Prisma parameterized queries
- **Error Handling** - No sensitive data in error responses

## 🚀 Deployment

### Build for Production

```bash
# Build TypeScript
npm run build

# Run production build
npm start
```

### Environment Variables

Ensure all required environment variables are set:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong random secret (32+ characters)
- `NODE_ENV` - Set to `production`
- `PORT` - Server port (default: 3000)

### Pre-Deployment Checklist

See [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) for comprehensive deployment checklist including:
- Security hardening
- Performance optimization
- Monitoring setup
- Database backup strategy
- Error tracking
- Load testing

## 📊 Sample Data

The seed script creates sample data for testing:

**Users:**
- alice@example.com (password: password123)
- bob@example.com (password: password123)
- charlie@example.com (password: password123)

**Groups:**
- Development Team (Alice, Bob)
- Marketing Team (Charlie)

**Messages:**
- Welcome message from Bob to Alice
- Team meeting announcement to Development Team
- Project update to Development Team

Run seeder: `npm run prisma:seed`

## 🛠️ Development

### Available Scripts

```bash
npm run dev              # Start development server with hot reload
npm run build            # Build TypeScript to JavaScript
npm start                # Start production server
npm test                 # Run tests in watch mode
npm run test:run         # Run tests once
npm run test:coverage    # Run tests with coverage
npm run test:ui          # Open Vitest UI
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio
npm run prisma:seed      # Seed database with sample data
npm run lint             # Lint code with ESLint
npm run format           # Format code with Prettier
```

### Code Style

- **TypeScript** - Strict mode enabled
- **ESLint** - Enforces code quality
- **Prettier** - Consistent code formatting
- **Conventional Commits** - Standardized commit messages

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure:
- All tests pass
- Code is formatted with Prettier
- No ESLint errors
- Add tests for new features
- Update documentation

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Prisma](https://www.prisma.io) - Amazing ORM
- [Express.js](https://expressjs.com) - Web framework
- [Vitest](https://vitest.dev) - Fast testing framework
- [TypeScript](https://www.typescriptlang.org) - Type safety

## 📧 Support

For questions or issues:
1. Check the [APPLICATION_GUIDE.md](./APPLICATION_GUIDE.md)
2. Review the learning guides (Beginner/Intermediate/Advanced)
3. Check existing GitHub issues
4. Create a new issue with detailed description

## 🎓 Learning Path

If you're new to Prisma and Vitest:

1. **Start Here**: [BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md)
   - Learn Prisma basics
   - Learn Vitest fundamentals
   - Practice with code snippets

2. **Next Level**: [INTERMEDIATE_GUIDE.md](./INTERMEDIATE_GUIDE.md)
   - Advanced queries and relations
   - Mocking and testing patterns
   - Complex scenarios

3. **Master It**: [ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md)
   - Performance optimization
   - Transactions and raw queries
   - Production best practices

4. **Build It**: [APPLICATION_GUIDE.md](./APPLICATION_GUIDE.md)
   - Setup and run the application
   - Explore the API
   - Understand the architecture

5. **Deploy It**: [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)
   - Pre-deployment checklist
   - Security hardening
   - Monitoring and maintenance

## 🌟 Features Roadmap

Future enhancements:
- [ ] Real-time messaging with WebSockets
- [ ] File attachments for messages
- [ ] Message search functionality
- [ ] Email notifications
- [ ] Message threading/replies
- [ ] User presence/online status
- [ ] Message reactions
- [ ] Admin dashboard
- [ ] Analytics and reporting

---

**Built with ❤️ using Express.js, Prisma, TypeScript, and Vitest**
