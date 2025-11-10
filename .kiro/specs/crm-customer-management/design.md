# Design Document: CRM Customer Management

## Overview

This design document outlines the architecture and implementation approach for a full-stack CRM prototype application. The system enables complete CRUD operations for customer accounts through a modern web interface backed by a RESTful API and PostgreSQL database.

The application follows clean architecture principles with strict separation of concerns across three primary layers: presentation (React frontend), business logic (Node.js/TypeScript service layer), and data access (Prisma repository layer).

## Architecture

### System Architecture

The system follows a three-tier architecture with clear boundaries between layers:

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[React SPA<br/>TypeScript + TailwindCSS]
    end
    
    subgraph "Backend API Layer - Node.js/Express"
        Controllers[API Controllers<br/>HTTP Request/Response]
        Services[Service Layer<br/>Business Logic & Validation]
        Repository[Repository Layer<br/>Prisma Client]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL Database<br/>Customer Accounts)]
    end
    
    UI -->|REST API Calls| Controllers
    Controllers -->|Delegates to| Services
    Services -->|Uses| Repository
    Repository -->|Queries| DB
```

### Technology Stack

**Frontend:**
- React 18+ with TypeScript
- TailwindCSS for styling
- React Router for navigation
- Zod for client-side validation
- Axios for API communication

**Backend:**
- Node.js with Express
- TypeScript for type safety
- Prisma ORM for database access
- Zod for server-side validation
- dotenv for configuration management

**Database:**
- PostgreSQL 14+
- Prisma migrations for schema management

**Testing:**
- Vitest for unit tests
- Playwright for E2E tests

### Layer Responsibilities

**API Layer (Controllers):**
- Handle HTTP requests and responses
- Parse and validate request parameters
- Delegate business logic to service layer
- Format responses with appropriate status codes
- Handle errors and return user-friendly messages

**Service Layer:**
- Implement business logic and validation rules
- Coordinate operations across repositories
- Enforce business constraints (e.g., email uniqueness)
- Transform data between API and repository formats
- Handle application-level errors

**Repository Layer:**
- Abstract database access through Prisma
- Provide CRUD operations for CustomerAccount entity
- Handle database-specific errors
- Manage transactions when needed
- Optimize queries with proper indexing

## Components and Interfaces

### Backend Components

#### 1. Customer Controller (`src/api/controllers/customerController.ts`)

Handles HTTP endpoints for customer operations:

```typescript
interface CustomerController {
  createCustomer(req: Request, res: Response): Promise<Response>
  getAllCustomers(req: Request, res: Response): Promise<Response>
  getCustomerById(req: Request, res: Response): Promise<Response>
  updateCustomer(req: Request, res: Response): Promise<Response>
  deleteCustomer(req: Request, res: Response): Promise<Response>
}
```

#### 2. Customer Service (`src/services/customerService.ts`)

Implements business logic:

```typescript
interface CustomerService {
  createCustomer(data: CreateCustomerDto): Promise<CustomerAccount>
  getAllCustomers(): Promise<CustomerAccount[]>
  getCustomerById(id: string): Promise<CustomerAccount | null>
  updateCustomer(id: string, data: UpdateCustomerDto): Promise<CustomerAccount>
  deleteCustomer(id: string): Promise<void>
  validateEmailUniqueness(email: string, excludeId?: string): Promise<boolean>
}
```

#### 3. Customer Repository (`src/repositories/customerRepository.ts`)

Provides data access:

```typescript
interface CustomerRepository {
  create(data: CreateCustomerData): Promise<CustomerAccount>
  findAll(): Promise<CustomerAccount[]>
  findById(id: string): Promise<CustomerAccount | null>
  findByEmail(email: string): Promise<CustomerAccount | null>
  update(id: string, data: UpdateCustomerData): Promise<CustomerAccount>
  delete(id: string): Promise<void>
}
```

### Frontend Components

#### Component Structure

```
src/
├── pages/
│   └── CustomerListPage.tsx          # Main page with table and modals
├── components/
│   ├── layout/
│   │   └── Layout.tsx                # App shell with header
│   ├── customer/
│   │   ├── CustomerTable.tsx         # Table displaying all customers
│   │   ├── CustomerTableRow.tsx      # Individual table row
│   │   ├── CustomerForm.tsx          # Reusable create/edit form
│   │   ├── SaveCustomerModal.tsx     # Modal for create/edit
│   │   └── DeleteConfirmModal.tsx    # Deletion confirmation
│   └── ui/
│       ├── Button.tsx                # Reusable button component
│       ├── Modal.tsx                 # Base modal component
│       ├── Input.tsx                 # Form input with validation
│       ├── LoadingSpinner.tsx        # Loading indicator
│       └── ErrorMessage.tsx          # Error display component
└── services/
    └── customerApi.ts                # API client for backend calls
```

#### Key Component Interfaces

**CustomerListPage:**
- Manages state for customer list, loading, and errors
- Handles modal open/close for create, edit, and delete
- Fetches customer data on mount
- Refreshes list after mutations

**CustomerForm:**
- Accepts mode (create/edit) and initial data
- Implements real-time validation with Zod
- Displays field-level error messages
- Calls API on submit and handles responses

**CustomerTable:**
- Receives customer array as props
- Renders rows with action buttons
- Emits events for edit and delete actions

## Data Models

### Database Schema

```prisma
model CustomerAccount {
  id          String   @id @default(uuid())
  firstName   String   @map("first_name")
  lastName    String   @map("last_name")
  email       String   @unique
  phoneNumber String?  @map("phone_number")
  address     String?
  city        String?
  state       String?
  country     String?
  dateCreated DateTime @default(now()) @map("date_created")

  @@index([email])
  @@map("customer_accounts")
}
```

### TypeScript Types

**Domain Model:**
```typescript
interface CustomerAccount {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  address?: string
  city?: string
  state?: string
  country?: string
  dateCreated: Date
}
```

**DTOs:**
```typescript
interface CreateCustomerDto {
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  address?: string
  city?: string
  state?: string
  country?: string
}

interface UpdateCustomerDto {
  firstName?: string
  lastName?: string
  email?: string
  phoneNumber?: string
  address?: string
  city?: string
  state?: string
  country?: string
}
```

### Validation Schemas

Using Zod for runtime validation:

```typescript
const createCustomerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email format"),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional()
})
```

## API Design

### RESTful Endpoints

| Method | Endpoint | Request Body | Response | Status Codes |
|--------|----------|--------------|----------|--------------|
| POST | `/api/customers` | CreateCustomerDto | CustomerAccount | 201, 400, 409 |
| GET | `/api/customers` | - | CustomerAccount[] | 200, 500 |
| GET | `/api/customers/:id` | - | CustomerAccount | 200, 404 |
| PUT | `/api/customers/:id` | UpdateCustomerDto | CustomerAccount | 200, 400, 404, 409 |
| DELETE | `/api/customers/:id` | - | - | 204, 404 |

### Response Formats

**Success Response:**
```json
{
  "success": true,
  "data": { /* CustomerAccount or array */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": { /* Optional validation errors */ }
  }
}
```

### Request Flow Example (Create Customer)

```mermaid
sequenceDiagram
    participant UI as React UI
    participant API as Express Controller
    participant SVC as Customer Service
    participant REPO as Customer Repository
    participant DB as PostgreSQL

    UI->>API: POST /api/customers
    API->>API: Validate request body
    API->>SVC: createCustomer(dto)
    SVC->>SVC: Validate business rules
    SVC->>REPO: findByEmail(email)
    REPO->>DB: SELECT WHERE email = ?
    DB-->>REPO: null
    REPO-->>SVC: null
    SVC->>REPO: create(data)
    REPO->>DB: INSERT INTO customer_accounts
    DB-->>REPO: New record
    REPO-->>SVC: CustomerAccount
    SVC-->>API: CustomerAccount
    API-->>UI: 201 Created + CustomerAccount
```

## Error Handling

### Error Categories

1. **Validation Errors (400):**
   - Missing required fields
   - Invalid email format
   - Invalid data types

2. **Conflict Errors (409):**
   - Duplicate email address

3. **Not Found Errors (404):**
   - Customer ID does not exist

4. **Server Errors (500):**
   - Database connection failures
   - Unexpected exceptions

### Error Handling Strategy

**Backend:**
- Use custom error classes (ValidationError, NotFoundError, ConflictError)
- Implement global error middleware in Express
- Log errors with appropriate severity levels
- Return consistent error response format

**Frontend:**
- Display field-level validation errors inline
- Show toast notifications for API errors
- Provide user-friendly error messages
- Implement retry logic for network failures

### Example Error Handling

```typescript
// Service layer
async createCustomer(data: CreateCustomerDto): Promise<CustomerAccount> {
  // Validate input
  const validated = createCustomerSchema.parse(data)
  
  // Check email uniqueness
  const existing = await this.repository.findByEmail(validated.email)
  if (existing) {
    throw new ConflictError('Email address already exists')
  }
  
  // Create customer
  try {
    return await this.repository.create(validated)
  } catch (error) {
    throw new DatabaseError('Failed to create customer', error)
  }
}
```

## Testing Strategy

### Unit Testing (Vitest)

**Repository Layer Tests:**
- Test CRUD operations with in-memory database or mocked Prisma client
- Verify query construction and result mapping
- Test error handling for database failures

**Service Layer Tests:**
- Mock repository dependencies
- Test business logic and validation rules
- Verify email uniqueness checks
- Test error scenarios (not found, conflicts)

**Controller Layer Tests:**
- Mock service dependencies
- Test request parsing and validation
- Verify response formatting and status codes
- Test error response handling

### E2E Testing (Playwright)

**Test Scenarios:**
1. Create new customer with valid data
2. Create customer with duplicate email (expect error)
3. View customer list
4. Edit existing customer
5. Delete customer with confirmation
6. Form validation (empty required fields)
7. Cancel operations (close modals without saving)

**Test Setup:**
- Use test database with migrations
- Seed initial data for consistent tests
- Clean up data after each test
- Test across different viewport sizes

### Test Coverage Goals

- Unit tests: 80%+ coverage for service and repository layers
- E2E tests: Cover all critical user workflows
- Focus on business logic and error paths

## Configuration Management

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/crm_db

# Server
PORT=3000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Configuration Loading

- Use dotenv to load .env file
- Validate required variables on startup
- Provide sensible defaults where appropriate
- Never commit .env files to version control

## Deployment Considerations

### Database Setup

1. Run Prisma migrations: `npx prisma migrate deploy`
2. Verify email index creation
3. Configure connection pooling limits
4. Set up database backups

### Application Startup

1. Load and validate environment variables
2. Initialize database connection pool
3. Start Express server
4. Log startup information

### Development Workflow

1. Install dependencies: `npm install`
2. Set up .env file with database credentials
3. Run migrations: `npx prisma migrate dev`
4. Start backend: `npm run dev` (in backend directory)
5. Start frontend: `npm run dev` (in frontend directory)
6. Run tests: `npm test`

## Security Considerations

- Validate all user input on both client and server
- Use parameterized queries (Prisma handles this)
- Implement rate limiting on API endpoints
- Enable CORS with specific origins
- Sanitize error messages (don't expose internal details)
- Use HTTPS in production
- Keep dependencies updated

## Performance Optimizations

- Database index on email field for fast lookups
- Connection pooling for database efficiency
- Lazy loading for large customer lists (future enhancement)
- Debounce form validation on frontend
- Cache customer list with invalidation on mutations
- Minimize bundle size with code splitting
