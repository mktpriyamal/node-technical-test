## Project Organization

The project uses a monorepo structure with separate backend and frontend directories.

## Backend Structure

```
backend/
├── src/
│   ├── api/
│   │   └── controllers/
│   │       └── customerController.ts    # HTTP request handlers
│   ├── services/
│   │   └── customerService.ts           # Business logic and validation
│   ├── repositories/
│   │   └── customerRepository.ts        # Data access layer (Prisma)
│   ├── types/
│   │   ├── customer.ts                  # Domain types and DTOs
│   │   └── errors.ts                    # Custom error classes
│   ├── middleware/
│   │   └── errorHandler.ts              # Global error handling
│   ├── config/
│   │   └── database.ts                  # Database configuration
│   └── server.ts                        # Express app setup and startup
├── prisma/
│   ├── schema.prisma                    # Database schema definition
│   └── migrations/                      # Migration files
├── tests/
│   ├── unit/
│   │   ├── services/                    # Service layer tests
│   │   ├── repositories/                # Repository tests
│   │   └── controllers/                 # Controller tests
│   └── e2e/                             # Playwright E2E tests
├── .env.example                         # Environment variable template
└── package.json
```

## Frontend Structure

```
frontend/
├── src/
│   ├── pages/
│   │   └── CustomerListPage.tsx         # Main customer management page
│   ├── components/
│   │   ├── layout/
│   │   │   └── Layout.tsx               # App shell with header
│   │   ├── customer/
│   │   │   ├── CustomerTable.tsx        # Table displaying all customers
│   │   │   ├── CustomerTableRow.tsx     # Individual table row
│   │   │   ├── CustomerForm.tsx         # Reusable create/edit form
│   │   │   ├── SaveCustomerModal.tsx    # Modal for create/edit
│   │   │   └── DeleteConfirmModal.tsx   # Deletion confirmation
│   │   └── ui/
│   │       ├── Button.tsx               # Reusable button
│   │       ├── Modal.tsx                # Base modal component
│   │       ├── Input.tsx                # Form input with validation
│   │       ├── LoadingSpinner.tsx       # Loading indicator
│   │       └── ErrorMessage.tsx         # Error display
│   ├── services/
│   │   └── customerApi.ts               # API client (Axios)
│   ├── types/
│   │   └── customer.ts                  # TypeScript types and schemas
│   ├── App.tsx                          # Root component with routing
│   └── main.tsx                         # Application entry point
├── public/                              # Static assets
└── package.json
```

## Key Architectural Patterns

### Backend Layers

1. **Controllers** (`api/controllers/`): Thin layer that handles HTTP concerns only
2. **Services** (`services/`): Contains all business logic, validation, and orchestration
3. **Repositories** (`repositories/`): Abstracts database operations using Prisma

Each layer depends only on the layer below it. Services use repositories, controllers use services.

### Frontend Component Organization

- **Pages** (`pages/`): Top-level route components that manage state and coordinate child components
- **Feature Components** (`components/customer/`): Domain-specific components for customer management
- **UI Components** (`components/ui/`): Reusable, generic UI elements
- **Layout Components** (`components/layout/`): App structure and navigation

### Shared Concerns

- **Types** (`types/`): TypeScript interfaces, DTOs, and domain models
- **Services** (frontend `services/`): API communication and external integrations
- **Validation**: Zod schemas should be defined near their usage (in services or types)

## File Naming Conventions

- Use PascalCase for component files: `CustomerTable.tsx`
- Use camelCase for service/utility files: `customerService.ts`
- Use kebab-case for test files: `customer-service.test.ts`
- Prisma schema uses snake_case for database columns, camelCase in TypeScript

## Import Organization

Organize imports in this order:
1. External dependencies (React, Express, etc.)
2. Internal absolute imports (types, services)
3. Relative imports (local components, utilities)

## Testing Structure

- Unit tests live in `tests/unit/` mirroring the source structure
- E2E tests live in `tests/e2e/` organized by user workflow
- Test files use `.test.ts` or `.spec.ts` suffix
- Mock dependencies at the layer boundary (e.g., mock repository in service tests)
