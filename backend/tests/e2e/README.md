# End-to-End Tests

This directory contains Playwright E2E tests for the CRM Customer Management application.

## Prerequisites

1. PostgreSQL database running
2. Backend and frontend dependencies installed
3. Playwright browsers installed (run `npx playwright install chromium`)

## Running Tests

### Run all E2E tests
```bash
npm run test:e2e
```

### Run tests with UI mode (interactive)
```bash
npm run test:e2e:ui
```

### Run specific test file
```bash
npx playwright test customer-crud.spec.ts
```

## Test Database Setup

The tests use the same database as development. Before running tests:

1. Ensure your database is running
2. Run migrations: `npx prisma migrate dev`
3. The test setup will clean and seed data automatically

## Test Coverage

The E2E tests cover:
- Creating new customers with valid data
- Duplicate email validation
- Viewing customer list
- Editing existing customers
- Deleting customers with confirmation
- Form validation for required fields
- Canceling create/edit operations

## Notes

- Tests run sequentially (workers: 1) to avoid database conflicts
- The test setup cleans the database before each test
- Backend and frontend servers are started automatically by Playwright
