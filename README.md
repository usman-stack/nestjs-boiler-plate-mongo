# LinkdOut API

A robust NestJS-based authentication API with role-based access control, email verification, and password recovery features. Built with TypeScript, MongoDB, and JWT authentication.

## 🚀 Features

### Authentication & Security
- **User Registration** - Secure user signup with email verification
- **User Authentication** - JWT-based login system
- **Password Recovery** - Forgot password and reset functionality
- **Email Verification** - Account verification via email tokens
- **Role-Based Access Control** - ADMIN and MEMBER roles with guards
- **Password Encryption** - bcrypt hashing for secure password storage

### Technical Features
- **MongoDB Integration** - Mongoose ODM with schema validation
- **Email Service** - Nodemailer integration for transactional emails
- **API Documentation** - Swagger/OpenAPI documentation
- **Input Validation** - Class-validator with custom error messages
- **Error Handling** - Global exception filters
- **Environment Configuration** - Joi validation for environment variables
- **CORS Support** - Configurable cross-origin resource sharing
- **Code Quality** - ESLint, Prettier, and Husky pre-commit hooks

## 📋 Prerequisites

- Node.js (v18 or higher)
- pnpm (package manager)
- MongoDB database
- SMTP server for email functionality

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd api-linkdout
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the root directory with the following variables:

   ```env
   # Application
   NODE_ENV=development
   PORT=3000
   FRONTEND_URL=http://localhost:3000

   # Database
   MONGODB_URI=mongodb://localhost:27017/linkdout

   # JWT Configuration
   JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters-long
   JWT_EXPIRES_IN=24h

   # SMTP Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   SMTP_FROM=noreply@linkdout.com
   ```

## 🚦 Running the Application

### Development Mode
```bash
# Start with file watching
pnpm run start:dev

# Start with debugging
pnpm run start:debug
```

### Production Mode
```bash
# Build the application
pnpm run build

# Start production server
pnpm run start:prod
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

When running in development mode, interactive API documentation is available at:
- **Swagger UI**: `http://localhost:3000/api`

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signup` | Register new user | ❌ |
| POST | `/auth/signin` | User login | ❌ |
| POST | `/auth/forgot-password` | Request password reset | ❌ |
| POST | `/auth/reset-password` | Reset password with token | ❌ |
| POST | `/auth/verify-email` | Verify email with token | ❌ |
| POST | `/auth/resend-verification` | Resend verification email | ❌ |
| GET | `/auth/profile` | Get user profile | ✅ |

### Example API Requests

#### User Registration
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "role": "MEMBER"
  }'
```

#### User Login
```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

#### Get Profile (with JWT token)
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🏗️ Project Structure

```
src/
├── app.module.ts              # Main application module
├── main.ts                    # Application entry point
├── common/                    # Shared utilities and configurations
│   ├── config/               # Configuration files
│   ├── decorators/           # Custom decorators
│   ├── enums/               # Application enums
│   ├── filters/             # Exception filters
│   ├── guards/              # Authentication guards
│   └── services/            # Shared services
├── interfaces/              # TypeScript interfaces
├── modules/                 # Feature modules
│   └── users/              # User management
│       ├── auth/           # Authentication logic
│       │   ├── dto/        # Data Transfer Objects
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── auth.module.ts
│       │   └── jwt.strategy.ts
│       └── schemas/        # MongoDB schemas
└── test/                   # Test files
```

## 🧪 Testing

```bash
# Unit tests
pnpm run test

# Watch mode
pnpm run test:watch

# Test coverage
pnpm run test:cov

# E2E tests
pnpm run test:e2e
```

## 🔧 Development Tools

### Code Quality
```bash
# Linting
pnpm run lint

# Formatting
pnpm run format
```

### Database Schema

#### User Schema
```typescript
{
  email: string;           // Unique, required
  password: string;        // Encrypted with bcrypt
  role: 'ADMIN' | 'MEMBER'; // Role-based access
  isEmailVerified: boolean; // Email verification status
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt: Date;         // Auto-generated
  updatedAt: Date;         // Auto-generated
}
```

## 🛡️ Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt with salt rounds
- **Input Validation** - Comprehensive request validation
- **CORS Protection** - Configurable CORS policies
- **Environment Validation** - Joi schema validation for config
- **Error Sanitization** - Secure error responses

## 🔐 User Roles

- **ADMIN** - Full system access
- **MEMBER** - Standard user permissions

Roles are enforced using guards and decorators throughout the application.

## 📧 Email Features

The application includes comprehensive email functionality:

- **Welcome emails** on registration
- **Email verification** for new accounts
- **Password reset** emails with secure tokens
- **Verification resend** capability

## 🚀 Deployment

### Environment Setup
Ensure all environment variables are properly configured for production:

- Use strong JWT secrets (32+ characters)
- Configure production MongoDB URI
- Set up production SMTP credentials
- Set NODE_ENV to 'production'

### Build and Deploy
```bash
# Build for production
pnpm run build

# Start production server
pnpm run start:prod
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the UNLICENSED License - see the package.json file for details.

## 🆘 Support

For support and questions:

1. Check the API documentation at `/api` endpoint
2. Review the codebase structure and comments
3. Create an issue in the repository

## 🔄 API Response Format

All API responses follow a consistent format:

```typescript
{
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}
```

---

Built with ❤️ using [NestJS](https://nestjs.com/)