# OpenAPI Documentation Design

## Overview

This design implements comprehensive OpenAPI 3.0 documentation for the existing CRM backend API using swagger-jsdoc for automatic generation and swagger-ui-express for interactive documentation serving. The solution integrates seamlessly with the existing Express application structure and Zod validation schemas.

## Architecture

### Documentation Generation Flow

```
Zod Schemas → OpenAPI Schema Converter → swagger-jsdoc → OpenAPI Specification → Swagger UI
     ↑                                                                              ↓
Route Annotations ────────────────────────────────────────────────────────→ Interactive Docs
```

### Integration Points

1. **Route Documentation**: JSDoc comments on controller methods with OpenAPI annotations
2. **Schema Generation**: Automatic conversion from existing Zod schemas to OpenAPI schemas
3. **Specification Assembly**: swagger-jsdoc combines route docs and schemas into complete spec
4. **UI Serving**: swagger-ui-express serves interactive documentation at `/api-docs`

## Components and Interfaces

### 1. OpenAPI Configuration Module (`src/config/openapi.ts`)

```typescript
interface OpenAPIConfig {
  definition: {
    openapi: string;
    info: {
      title: string;
      version: string;
      description: string;
    };
    servers: Array<{
      url: string;
      description: string;
    }>;
    components: {
      schemas: Record<string, any>;
      responses: Record<string, any>;
    };
  };
  apis: string[];
}
```

**Responsibilities:**
- Define base OpenAPI specification structure
- Configure API metadata (title, version, description)
- Set up server configurations for different environments
- Define reusable components (schemas, responses)

### 2. Schema Converter Utility (`src/utils/zodToOpenAPI.ts`)

```typescript
interface SchemaConverter {
  convertZodSchema(zodSchema: z.ZodSchema): OpenAPISchema;
  generateComponentSchemas(): Record<string, OpenAPISchema>;
}
```

**Responsibilities:**
- Convert Zod validation schemas to OpenAPI schema format
- Handle complex schema types (objects, arrays, optionals, unions)
- Generate reusable component schemas for customer data models
- Maintain type safety between Zod and OpenAPI representations

### 3. Documentation Middleware (`src/middleware/documentation.ts`)

```typescript
interface DocumentationMiddleware {
  setupSwaggerDocs(app: Express): void;
  generateSpec(): OpenAPISpecification;
}
```

**Responsibilities:**
- Initialize swagger-jsdoc with configuration
- Set up Swagger UI middleware at `/api-docs` endpoint
- Provide JSON specification endpoint at `/api-docs.json`
- Handle development vs production documentation serving

### 4. Enhanced Controller Annotations

Each controller method will include comprehensive JSDoc comments with OpenAPI annotations:

```typescript
/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Create a new customer
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCustomerData'
 *     responses:
 *       201:
 *         $ref: '#/components/responses/CustomerCreated'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
```

## Data Models

### OpenAPI Schema Definitions

Generated from existing Zod schemas and TypeScript interfaces:

#### CustomerAccount Schema
```yaml
CustomerAccount:
  type: object
  required: [id, firstName, lastName, email, dateCreated]
  properties:
    id:
      type: string
      format: uuid
      description: Unique customer identifier
    firstName:
      type: string
      minLength: 1
      example: "John"
    lastName:
      type: string
      minLength: 1
      example: "Doe"
    email:
      type: string
      format: email
      example: "john.doe@example.com"
    phoneNumber:
      type: string
      nullable: true
      example: "+1-555-123-4567"
    address:
      type: string
      nullable: true
      example: "123 Main St"
    city:
      type: string
      nullable: true
      example: "New York"
    state:
      type: string
      nullable: true
      example: "NY"
    country:
      type: string
      nullable: true
      example: "USA"
    dateCreated:
      type: string
      format: date-time
      example: "2024-01-15T10:30:00Z"
```

#### Response Schemas
```yaml
SuccessResponse:
  type: object
  required: [success, data]
  properties:
    success:
      type: boolean
      example: true
    data:
      oneOf:
        - $ref: '#/components/schemas/CustomerAccount'
        - type: array
          items:
            $ref: '#/components/schemas/CustomerAccount'

ErrorResponse:
  type: object
  required: [success, error]
  properties:
    success:
      type: boolean
      example: false
    error:
      type: object
      properties:
        message:
          type: string
        details:
          type: array
          items:
            type: string
```

## Error Handling

### Documentation Error Scenarios

1. **Schema Conversion Errors**: Log warnings for unsupported Zod schema types
2. **Specification Generation Failures**: Graceful fallback with basic documentation
3. **UI Serving Errors**: Proper error responses for documentation endpoints

### Error Response Documentation

All API endpoints will document standard error responses:
- `400 Bad Request`: Validation errors with detailed field-level messages
- `404 Not Found`: Resource not found errors
- `409 Conflict`: Duplicate email constraint violations
- `500 Internal Server Error`: Unexpected server errors

## Testing Strategy

### Documentation Validation Tests

1. **Schema Generation Tests** (`tests/unit/utils/zodToOpenAPI.test.ts`)
   - Verify correct conversion of Zod schemas to OpenAPI format
   - Test handling of optional fields, arrays, and nested objects
   - Validate generated schema compliance with OpenAPI 3.0 spec

2. **Specification Generation Tests** (`tests/unit/config/openapi.test.ts`)
   - Ensure complete OpenAPI specification is generated
   - Verify all routes are documented with proper schemas
   - Test specification validates against OpenAPI schema

3. **Documentation Endpoint Tests** (`tests/e2e/documentation.spec.ts`)
   - Verify `/api-docs` serves Swagger UI interface
   - Test `/api-docs.json` returns valid OpenAPI specification
   - Validate interactive testing functionality works correctly

### Integration with Existing Tests

- Extend existing E2E tests to verify API responses match documented schemas
- Add schema validation to controller tests using generated OpenAPI schemas
- Ensure documentation stays synchronized with API changes through CI validation

## Implementation Dependencies

### New Package Dependencies

```json
{
  "swagger-jsdoc": "^6.2.8",
  "swagger-ui-express": "^5.0.0"
}
```

### Development Dependencies

```json
{
  "@types/swagger-jsdoc": "^6.0.4",
  "@types/swagger-ui-express": "^4.1.6"
}
```

## Configuration Integration

### Environment Variables

```bash
# Documentation serving (development only by default)
ENABLE_API_DOCS=true
API_DOCS_PATH=/api-docs

# Documentation metadata
API_TITLE="CRM Customer Management API"
API_VERSION="1.0.0"
API_DESCRIPTION="RESTful API for customer account management"
```

### Server Integration

The documentation will be integrated into the existing server setup:

1. **Development Mode**: Full Swagger UI with interactive testing enabled
2. **Production Mode**: Optional documentation serving (disabled by default for security)
3. **Health Check Integration**: Documentation endpoint status in health check response

## Security Considerations

1. **Production Deployment**: Documentation serving disabled by default in production
2. **Sensitive Data**: No sensitive configuration or internal implementation details exposed
3. **CORS Configuration**: Documentation endpoints respect existing CORS settings
4. **Rate Limiting**: Documentation endpoints can be excluded from API rate limiting

## Performance Impact

1. **Startup Time**: Minimal impact (~50ms) for specification generation
2. **Memory Usage**: Small increase (~2MB) for cached OpenAPI specification
3. **Runtime Performance**: No impact on API endpoints, documentation served separately
4. **Build Size**: Negligible increase with tree-shaking of unused documentation code