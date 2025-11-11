# CRM Customer Management System

A full-stack Customer Relationship Management (CRM) prototype application demonstrating complete CRUD operations for customer accounts. Built with clean architecture principles, featuring a React frontend, Express backend, and PostgreSQL database.

## Overview

This application provides a web-based interface for managing customer accounts with the following capabilities:
- Create new customer accounts with validation
- View a list of all customers
- View and edit individual customer details
- Delete customer accounts with confirmation
- Real-time form validation on both client and server

The system follows clean architecture with strict separation between presentation (React), business logic (Express services), and data access (Prisma repository) layers.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (SPA)                     │
│              TypeScript + TailwindCSS + Vite                 │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API
┌────────────────────────▼────────────────────────────────────┐
│                   Express Backend API                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Controllers  │→ │   Services   │→ │ Repositories │      │
│  │  (HTTP)      │  │ (Business    │  │  (Prisma)    │      │
│  │              │  │  Logic)      │  │              │      │
│  └──────────────┘  └──────────────┘  └──────┬───────┘      │
└─────────────────────────────────────────────┼──────────────┘
                                              │
                         ┌────────────────────▼────────────────┐
                         │      PostgreSQL Database            │
                         │    (Customer Accounts Table)        │
                         └─────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Runtime:** Node.js 18+ with TypeScript
- **Framework:** Express
- **Database:** PostgreSQL 14+
- **ORM:** Prisma (migrations, connection pooling, type-safe queries)
- **Validation:** Zod for runtime validation
- **Testing:** Vitest (unit tests), Playwright (E2E tests)

### Frontend
- **Framework:** React 18+ with TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Routing:** React Router
- **HTTP Client:** Axios
- **Validation:** Zod (shared schemas with backend)

## Getting Started

You can run this application in two ways:

### Option 1: Docker Deployment (Recommended)

**Prerequisites:**
- Docker Engine 20.10+
- Docker Compose 2.0+

**Quick Start:**
```bash
# Clone the repository
git clone <repository-url>
cd crm-customer-management

# Deploy with Docker (production-ready)
./scripts/deploy.sh

# Or start development environment
./scripts/dev.sh
```

**Access the application:**
- Production: http://localhost:3000
- Development: http://localhost:5173 (frontend), http://localhost:3000 (backend)

For detailed Docker deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

### Option 2: Local Development Setup

**Prerequisites:**
- **Node.js:** Version 18.0.0 or higher
- **npm:** Version 9.0.0 or higher (comes with Node.js)
- **PostgreSQL:** Version 14.0 or higher
- **Git:** For cloning the repository

You can verify your installations:
```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be 9.0.0 or higher
psql --version    # Should be 14.0 or higher
```

### 1. Clone the Repository

```bash
git clone <repository-url>
cd crm-customer-management
```

### 2. Database Setup

Create a PostgreSQL database for the application:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE crm_db;

# Create a user (optional, if not using default postgres user)
CREATE USER crm_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE crm_db TO crm_user;

# Exit psql
\q
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/crm_db"
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

```bash
# Run database migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# Start the backend server
npm run dev
```

The backend API will be available at `http://localhost:3000`

### 4. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Set up environment variables (if needed)
cp .env.example .env
```

Edit the `.env` file:
```env
VITE_API_URL=http://localhost:3000
```

```bash
# Start the frontend development server
npm run dev
```

The frontend application will be available at `http://localhost:5173`

### 5. Verify Installation

1. Open your browser and navigate to `http://localhost:5173`
2. You should see the Customer Management interface
3. Try creating a new customer to verify the full stack is working

## Project Structure

```
crm-customer-management/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   └── controllers/        # HTTP request handlers
│   │   ├── services/               # Business logic and validation
│   │   ├── repositories/           # Data access layer (Prisma)
│   │   ├── types/                  # TypeScript types and DTOs
│   │   ├── middleware/             # Express middleware
│   │   ├── config/                 # Configuration management
│   │   └── server.ts               # Express app setup
│   ├── prisma/
│   │   ├── schema.prisma           # Database schema
│   │   └── migrations/             # Migration files
│   ├── tests/
│   │   ├── unit/                   # Unit tests (Vitest)
│   │   └── e2e/                    # E2E tests (Playwright)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/                  # Route components
│   │   ├── components/
│   │   │   ├── customer/           # Customer-specific components
│   │   │   ├── ui/                 # Reusable UI components
│   │   │   └── layout/             # Layout components
│   │   ├── services/               # API client
│   │   ├── types/                  # TypeScript types
│   │   ├── App.tsx                 # Root component
│   │   └── main.tsx                # Entry point
│   └── package.json
└── README.md
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Create Customer
```http
POST /api/customers
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "country": "USA"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "dateCreated": "2025-11-11T10:30:00.000Z"
  }
}
```

**Error Response (409 Conflict):**
```json
{
  "success": false,
  "error": {
    "message": "Email address already exists",
    "code": "CONFLICT"
  }
}
```

#### Get All Customers
```http
GET /api/customers
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phoneNumber": "+1234567890",
      "address": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "dateCreated": "2025-11-11T10:30:00.000Z"
    }
  ]
}
```

#### Get Customer by ID
```http
GET /api/customers/:id
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "dateCreated": "2025-11-11T10:30:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": {
    "message": "Customer not found",
    "code": "NOT_FOUND"
  }
}
```

#### Update Customer
```http
PUT /api/customers/:id
Content-Type: application/json

{
  "firstName": "Jane",
  "email": "jane.doe@example.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane.doe@example.com",
    "phoneNumber": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "dateCreated": "2025-11-11T10:30:00.000Z"
  }
}
```

#### Delete Customer
```http
DELETE /api/customers/:id
```

**Response (204 No Content):**
```
(Empty response body)
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "error": {
    "message": "Customer not found",
    "code": "NOT_FOUND"
  }
}
```

### Status Codes

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `204 No Content` - Request succeeded with no response body
- `400 Bad Request` - Invalid request data or validation error
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate email)
- `500 Internal Server Error` - Server error

## Development

### Running Tests

#### Backend Unit Tests
```bash
cd backend
npm test                    # Run all tests once
npm run test:watch          # Run tests in watch mode
npm run test:coverage       # Run tests with coverage report
```

#### Backend E2E Tests
```bash
cd backend
npm run test:e2e           # Run Playwright E2E tests
```

#### Frontend Tests
```bash
cd frontend
npm test                   # Run frontend tests
```

### Database Operations

#### View Database in Prisma Studio
```bash
cd backend
npx prisma studio
```
Opens a GUI at `http://localhost:5555` to view and edit database records.

#### Create a New Migration
```bash
cd backend
npx prisma migrate dev --name migration_name
```

#### Reset Database (WARNING: Deletes all data)
```bash
cd backend
npx prisma migrate reset
```

#### Apply Migrations in Production
```bash
cd backend
npx prisma migrate deploy
```

### Building for Production

#### Backend
```bash
cd backend
npm run build              # Compiles TypeScript to JavaScript in dist/
npm start                  # Runs the production build
```

#### Frontend
```bash
cd frontend
npm run build              # Creates optimized production build in dist/
npm run preview            # Preview production build locally
```

## Troubleshooting

### Database Connection Issues

**Problem:** `Error: Can't reach database server`

**Solutions:**
1. Verify PostgreSQL is running:
   ```bash
   # macOS
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   ```

2. Check your `DATABASE_URL` in `.env`:
   - Ensure the host, port, username, and password are correct
   - Default PostgreSQL port is 5432

3. Test database connection:
   ```bash
   psql -U postgres -d crm_db
   ```

### Migration Errors

**Problem:** `Migration failed` or `Schema is out of sync`

**Solutions:**
1. Reset the database (development only):
   ```bash
   cd backend
   npx prisma migrate reset
   ```

2. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```

3. If migrations are corrupted, delete the `prisma/migrations` folder and recreate:
   ```bash
   rm -rf prisma/migrations
   npx prisma migrate dev --name init
   ```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solutions:**
1. Find and kill the process using the port:
   ```bash
   # macOS/Linux
   lsof -ti:3000 | xargs kill -9
   
   # Or change the port in backend/.env
   PORT=3001
   ```

### CORS Errors

**Problem:** `Access to XMLHttpRequest blocked by CORS policy`

**Solutions:**
1. Verify `CORS_ORIGIN` in `backend/.env` matches your frontend URL:
   ```env
   CORS_ORIGIN=http://localhost:5173
   ```

2. Restart the backend server after changing environment variables

### Frontend Not Connecting to Backend

**Problem:** API requests fail with network errors

**Solutions:**
1. Verify backend is running on `http://localhost:3000`
2. Check `VITE_API_URL` in `frontend/.env`
3. Verify Vite proxy configuration in `frontend/vite.config.ts`
4. Clear browser cache and restart frontend dev server

### TypeScript Errors

**Problem:** Type errors or `Cannot find module` errors

**Solutions:**
1. Regenerate Prisma Client:
   ```bash
   cd backend
   npx prisma generate
   ```

2. Reinstall dependencies:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. Restart your IDE/editor to reload TypeScript server

### Tests Failing

**Problem:** Unit or E2E tests fail unexpectedly

**Solutions:**
1. Ensure test database is set up:
   ```bash
   # Check backend/.env.test exists with test database URL
   DATABASE_URL="postgresql://postgres:password@localhost:5432/crm_test"
   ```

2. Run migrations on test database:
   ```bash
   cd backend
   NODE_ENV=test npx prisma migrate deploy
   ```

3. Clear test data:
   ```bash
   cd backend
   npm run test:e2e -- --project=setup
   ```

### Environment Variables Not Loading

**Problem:** Application can't read environment variables

**Solutions:**
1. Verify `.env` file exists and is in the correct directory
2. Restart the development server after changing `.env`
3. Check for typos in variable names
4. Ensure `.env` is not in `.gitignore` for local development

## Contributing

This is a prototype application. For production use, consider adding:
- Authentication and authorization
- Input sanitization and rate limiting
- Pagination for customer lists
- Search and filtering capabilities
- Audit logging
- Data backup and recovery procedures
- Comprehensive error monitoring
- Performance optimization

## License

This project is a prototype for demonstration purposes.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the spec documents in `.kiro/specs/crm-customer-management/`
3. Verify all prerequisites are correctly installed
4. Check application logs for detailed error messages
