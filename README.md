# Enhanced Authentication API with Hono.js, Bun & PostgreSQL

A modern, secure, and scalable authentication API built with Hono.js, Bun runtime, and PostgreSQL. Features JWT-based authentication with refresh tokens, user management, and a protected products API.

## 🚀 Features

- **JWT Authentication** - Secure access and refresh tokens
- **User Management** - Registration, login, profile management
- **Protected Routes** - Role-based access control
- **Products API** - CRUD operations with authentication
- **PostgreSQL Integration** - Robust database support
- **TypeScript** - Full type safety
- **Input Validation** - Zod schema validation
- **Error Handling** - Comprehensive error management
- **CORS Support** - Cross-origin resource sharing

## 📦 Tech Stack

- **Runtime**: Bun (with Node.js compatibility)
- **Framework**: Hono.js
- **Database**: PostgreSQL
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **Language**: TypeScript

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd enhanced-auth-api
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/your_database
   ACCESS_TOKEN_SECRET=your_super_secret_access_token_key_here_min_32_chars
   REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key_here_min_32_chars
   PORT=3000
   NODE_ENV=development
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database (if not exists)
   createdb your_database_name
   
   # Run schema migration
   psql your_database_name -f database/schema.sql
   ```

5. **Start the development server**
   ```bash
   bun run dev
   ```

## 📁 Project Structure

```
src/
├─ index.ts          # Server entry point
├─ app.ts           # Main application setup
├─ routes/          # API route definitions
│   ├─ index.ts     # Main router
│   ├─ auth.ts      # Authentication routes
│   └─ products.ts  # Products routes (protected)
├─ controllers/     # Route controllers
│   ├─ authController.ts
│   └─ productsController.ts
├─ services/        # Business logic
│   ├─ authService.ts
│   ├─ userService.ts
│   └─ dbService.ts
├─ models/          # TypeScript interfaces
│   ├─ User.ts
│   ├─ Product.ts
│   └─ RefreshToken.ts
├─ middlewares/     # Custom middlewares
│   ├─ logger.ts
│   ├─ errorHandler.ts
│   └─ auth.ts
├─ utils/           # Utility functions
│   ├─ response.ts
│   ├─ jwt.ts
│   └─ validation.ts
└─ config/          # Configuration
    └─ env.ts
```

## 🗄️ Database Schema

The API uses three main tables:

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `username` (VARCHAR(50) UNIQUE)
- `password` (TEXT - bcrypt hashed)
- `email` (VARCHAR(100) UNIQUE)
- `first_name`, `last_name` (VARCHAR(100))
- `gender` (ENUM: 'male', 'female')
- `image` (TEXT - avatar URL)
- `created_at`, `updated_at` (TIMESTAMP)

### Products Table
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(100))
- `description` (TEXT)
- `price` (DECIMAL(10,2))
- `stock` (INTEGER)
- `image` (TEXT - product image URL)
- `created_at`, `updated_at` (TIMESTAMP)

### Refresh Tokens Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (INTEGER REFERENCES users)
- `token` (TEXT UNIQUE)
- `expires_at` (TIMESTAMP)
- `created_at` (TIMESTAMP)

## 🔐 API Endpoints

### Authentication Endpoints

#### POST `/api/auth/register`
Register a new user.

**Request:**
```json
{
  "username": "john_doe",
  "password": "password123",
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "gender": "male",
  "image": "https://example.com/avatar.jpg"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "gender": "male",
      "image": "https://example.com/avatar.jpg"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 3600
    }
  }
}
```

#### POST `/api/auth/login`
Login user.

**Request:**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Response:** Same as register response.

#### POST `/api/auth/refresh`
Refresh access token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 3600
  }
}
```

#### GET `/api/auth/me`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST `/api/auth/logout`
Logout user (revoke refresh token).

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Products Endpoints (Protected)

All products endpoints require authentication.

#### GET `/api/products`
Get all products with pagination.

**Query Parameters:**
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 10)

**Headers:**
```
Authorization: Bearer <access_token>
```

#### GET `/api/products/:id`
Get product by ID.

#### POST `/api/products`
Create new product.

**Request:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "stock": 50,
  "image": "https://example.com/product.jpg"
}
```

#### PUT `/api/products/:id`
Update product.

#### DELETE `/api/products/:id`
Delete product.

### Utility Endpoints

#### GET `/api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "success",
  "message": "API is healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🚦 Usage Examples

### Authentication Flow

1. **Register a user:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "username": "testuser",
       "password": "password123",
       "email": "test@example.com",
       "firstName": "Test",
       "lastName": "User"
     }'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "testuser", "password": "password123"}'
   ```

3. **Access protected route:**
   ```bash
   curl -X GET http://localhost:3000/api/auth/me \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
   ```

4. **Refresh token:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/refresh \
     -H "Content-Type: application/json" \
     -d '{"refreshToken": "YOUR_REFRESH_TOKEN"}'
   ```

### Products API Usage

```bash
# Get all products
curl -X GET "http://localhost:3000/api/products?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Create product
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "description": "Product description",
    "price": 99.99,
    "stock": 50
  }'
```

## 🔧 Development

### Scripts

```bash
# Development with hot reload
bun run dev

# Production start
bun run start

# Build for production
bun run build

# Run database migration
bun run db:migrate
```

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `ACCESS_TOKEN_SECRET` | JWT access token secret | Yes | - |
| `REFRESH_TOKEN_SECRET` | JWT refresh token secret | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |

### Testing

```bash
# Run tests (if implemented)
bun test

# Test database connection
curl http://localhost:3000/api/health
```

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Refresh Token Rotation**: Automatic token refresh
- **Input Validation**: Zod schema validation
- **SQL Injection Prevention**: Parameterized queries
- **CORS**: Configurable cross-origin policies
- **Error Handling**: Secure error messages

## 📝 License

MIT License - feel free to use this project for learning and development purposes.

**Happy Coding!** 🚀