## Technology Stack

### Backend
- **Runtime:** Node.js with TypeScript
- **Framework:** Express
- **Database:** PostgreSQL
- **ORM:** Prisma (handles migrations, connection pooling, and type-safe queries)
- **Validation:** Zod for runtime validation
- **Configuration:** dotenv for environment variables

### Frontend
- **Framework:** React 18+ with TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Routing:** React Router
- **HTTP Client:** Axios
- **Validation:** Zod (shared schemas with backend)

### Testing
- **Unit Tests:** Vitest for service layer, repository, and API handlers
- **E2E Tests:** Playwright for complete CRUD workflows

## Architecture Principles

The application follows **clean architecture** with strict separation of concerns:

1. **API Layer (Controllers):** Handle HTTP requests/responses, parse parameters, delegate to services
2. **Service Layer:** Implement business logic, validation rules, and coordinate repository operations
3. **Repository Layer:** Abstract all database access through Prisma, provide CRUD operations
4. **Data Layer:** PostgreSQL database with indexed email field

Dependencies flow inward: Controllers → Services → Repository → Database

## Common Commands

### Initial Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL and other config

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### Development
```bash
# Start backend server (from backend directory)
npm run dev

# Start frontend dev server (from frontend directory)
npm run dev
```

### Testing
```bash
# Run unit tests
npm test

# Run unit tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e
```

### Database Operations
```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations in production
npx prisma migrate deploy

# Open Prisma Studio (database GUI)
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Build
```bash
# Build backend for production
npm run build

# Build frontend for production
npm run build
```

## Configuration

All configuration is managed through environment variables in a `.env` file:

- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Backend server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `CORS_ORIGIN`: Allowed frontend origin for CORS

Never commit `.env` files to version control. Use `.env.example` as a template.

## Database Requirements

- PostgreSQL 14 or higher
- Connection pooling is handled automatically by Prisma
- Email field must have a unique constraint and index
- Use migrations for all schema changes
