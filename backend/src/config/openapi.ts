import swaggerJSDoc from 'swagger-jsdoc';
import { config } from './environment.js';

/**
 * OpenAPI 3.0 specification configuration for the CRM Customer Management API
 */
export const openApiDefinition = {
  openapi: '3.0.0',
  info: {
    title: config.documentation.title,
    version: config.documentation.version,
    description: config.documentation.description,
    contact: {
      name: 'API Support',
      email: 'support@crm-api.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: config.server.nodeEnv === 'production' 
        ? 'https://api.crm.com' 
        : `http://localhost:${config.server.port}`,
      description: config.server.nodeEnv === 'production' 
        ? 'Production server' 
        : 'Development server',
    },
  ],
  components: {
    schemas: {
      // Customer data schemas - will be populated by schema converter
      CustomerAccount: {
        type: 'object',
        required: ['id', 'firstName', 'lastName', 'email', 'dateCreated'],
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Unique customer identifier',
            example: '123e4567-e89b-12d3-a456-426614174000',
          },
          firstName: {
            type: 'string',
            minLength: 1,
            description: 'Customer first name',
            example: 'John',
          },
          lastName: {
            type: 'string',
            minLength: 1,
            description: 'Customer last name',
            example: 'Doe',
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'Customer email address (unique)',
            example: 'john.doe@example.com',
          },
          phoneNumber: {
            type: 'string',
            nullable: true,
            description: 'Customer phone number',
            example: '+1-555-123-4567',
          },
          address: {
            type: 'string',
            nullable: true,
            description: 'Customer street address',
            example: '123 Main St',
          },
          city: {
            type: 'string',
            nullable: true,
            description: 'Customer city',
            example: 'New York',
          },
          state: {
            type: 'string',
            nullable: true,
            description: 'Customer state/province',
            example: 'NY',
          },
          country: {
            type: 'string',
            nullable: true,
            description: 'Customer country',
            example: 'USA',
          },
          dateCreated: {
            type: 'string',
            format: 'date-time',
            description: 'Account creation timestamp',
            example: '2024-01-15T10:30:00Z',
          },
        },
      },
      CreateCustomerData: {
        type: 'object',
        required: ['firstName', 'lastName', 'email'],
        properties: {
          firstName: {
            type: 'string',
            minLength: 1,
            description: 'Customer first name',
            example: 'John',
          },
          lastName: {
            type: 'string',
            minLength: 1,
            description: 'Customer last name',
            example: 'Doe',
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'Customer email address (must be unique)',
            example: 'john.doe@example.com',
          },
          phoneNumber: {
            type: 'string',
            description: 'Customer phone number',
            example: '+1-555-123-4567',
          },
          address: {
            type: 'string',
            description: 'Customer street address',
            example: '123 Main St',
          },
          city: {
            type: 'string',
            description: 'Customer city',
            example: 'New York',
          },
          state: {
            type: 'string',
            description: 'Customer state/province',
            example: 'NY',
          },
          country: {
            type: 'string',
            description: 'Customer country',
            example: 'USA',
          },
        },
      },
      UpdateCustomerData: {
        type: 'object',
        properties: {
          firstName: {
            type: 'string',
            minLength: 1,
            description: 'Customer first name',
            example: 'John',
          },
          lastName: {
            type: 'string',
            minLength: 1,
            description: 'Customer last name',
            example: 'Doe',
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'Customer email address (must be unique)',
            example: 'john.doe@example.com',
          },
          phoneNumber: {
            type: 'string',
            description: 'Customer phone number',
            example: '+1-555-123-4567',
          },
          address: {
            type: 'string',
            description: 'Customer street address',
            example: '123 Main St',
          },
          city: {
            type: 'string',
            description: 'Customer city',
            example: 'New York',
          },
          state: {
            type: 'string',
            description: 'Customer state/province',
            example: 'NY',
          },
          country: {
            type: 'string',
            description: 'Customer country',
            example: 'USA',
          },
        },
      },
      // Standard response schemas
      SuccessResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: {
            type: 'boolean',
            description: 'Indicates successful operation',
            example: true,
          },
          data: {
            description: 'Response payload - can be a single object or array',
            oneOf: [
              { $ref: '#/components/schemas/CustomerAccount' },
              {
                type: 'array',
                items: { $ref: '#/components/schemas/CustomerAccount' }
              }
            ]
          },
        },
      },
      ValidationErrorDetail: {
        type: 'object',
        required: ['field', 'message', 'code'],
        properties: {
          field: {
            type: 'string',
            description: 'The field that failed validation',
            example: 'email',
          },
          message: {
            type: 'string',
            description: 'Human-readable validation error message',
            example: 'Invalid email format',
          },
          code: {
            type: 'string',
            description: 'Zod validation error code',
            example: 'invalid_string',
          },
          value: {
            description: 'The invalid value that was provided (optional)',
            example: 'invalid-email',
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['success', 'error'],
        properties: {
          success: {
            type: 'boolean',
            description: 'Indicates failed operation',
            example: false,
          },
          error: {
            type: 'object',
            required: ['message', 'code'],
            properties: {
              message: {
                type: 'string',
                description: 'Human-readable error message',
                example: 'Validation failed',
              },
              code: {
                type: 'string',
                description: 'Machine-readable error code',
                enum: [
                  'VALIDATION_ERROR',
                  'NOT_FOUND',
                  'CONFLICT',
                  'DATABASE_ERROR',
                  'INTERNAL_ERROR'
                ],
                example: 'VALIDATION_ERROR',
              },
              details: {
                description: 'Additional error details (optional)',
                oneOf: [
                  {
                    type: 'array',
                    items: { $ref: '#/components/schemas/ValidationErrorDetail' },
                    description: 'Detailed field-level validation errors',
                  },
                  {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Array of simple error messages',
                    example: ['First name is required', 'Invalid email format']
                  },
                  {
                    type: 'string',
                    description: 'Simple error detail string',
                    example: 'This operation conflicts with existing data. Please check for duplicate values.'
                  }
                ]
              },
            },
          },
        },
      },
      // Parameter schemas
      CustomerIdParameter: {
        type: 'string',
        format: 'uuid',
        description: 'Unique customer identifier',
        example: '123e4567-e89b-12d3-a456-426614174000',
        pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      },
    },
    parameters: {
      CustomerId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Unique customer identifier (UUID)',
        schema: {
          $ref: '#/components/schemas/CustomerIdParameter'
        }
      }
    },
    responses: {
      // Success responses
      CustomerCreated: {
        description: 'Customer account successfully created with generated ID and timestamp',
        content: {
          'application/json': {
            schema: {
              allOf: [
                { $ref: '#/components/schemas/SuccessResponse' },
                {
                  properties: {
                    data: { $ref: '#/components/schemas/CustomerAccount' }
                  }
                }
              ]
            },
            examples: {
              newCustomerComplete: {
                summary: 'Newly created customer with all fields',
                value: {
                  success: true,
                  data: {
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john.doe@example.com',
                    phoneNumber: '+1-555-123-4567',
                    address: '123 Main St',
                    city: 'New York',
                    state: 'NY',
                    country: 'USA',
                    dateCreated: '2024-01-15T10:30:00.000Z'
                  }
                }
              },
              newCustomerMinimal: {
                summary: 'Newly created customer with required fields only',
                value: {
                  success: true,
                  data: {
                    id: '987fcdeb-51d2-43a1-b789-123456789abc',
                    firstName: 'Jane',
                    lastName: 'Smith',
                    email: 'jane.smith@example.com',
                    phoneNumber: null,
                    address: null,
                    city: null,
                    state: null,
                    country: null,
                    dateCreated: '2024-01-15T10:31:15.000Z'
                  }
                }
              }
            }
          },
        },
      },
      CustomerRetrieved: {
        description: 'Customer account details successfully retrieved',
        content: {
          'application/json': {
            schema: {
              allOf: [
                { $ref: '#/components/schemas/SuccessResponse' },
                {
                  properties: {
                    data: { $ref: '#/components/schemas/CustomerAccount' }
                  }
                }
              ]
            },
            examples: {
              businessCustomer: {
                summary: 'Business customer with complete information',
                value: {
                  success: true,
                  data: {
                    id: '456e7890-f12b-34c5-d678-901234567890',
                    firstName: 'Sarah',
                    lastName: 'Johnson',
                    email: 'sarah.johnson@techcorp.com',
                    phoneNumber: '+1-555-987-6543',
                    address: '456 Business Plaza, Suite 200',
                    city: 'San Francisco',
                    state: 'CA',
                    country: 'USA',
                    dateCreated: '2024-01-10T08:15:30.000Z'
                  }
                }
              },
              internationalCustomer: {
                summary: 'International customer',
                value: {
                  success: true,
                  data: {
                    id: '789abcde-f012-3456-7890-abcdef123456',
                    firstName: 'Pierre',
                    lastName: 'Dubois',
                    email: 'pierre.dubois@email.fr',
                    phoneNumber: '+33-1-23-45-67-89',
                    address: '15 Rue de la Paix',
                    city: 'Paris',
                    state: 'Île-de-France',
                    country: 'France',
                    dateCreated: '2024-01-08T14:22:10.000Z'
                  }
                }
              }
            }
          },
        },
      },
      CustomerUpdated: {
        description: 'Customer account successfully updated with new information',
        content: {
          'application/json': {
            schema: {
              allOf: [
                { $ref: '#/components/schemas/SuccessResponse' },
                {
                  properties: {
                    data: { $ref: '#/components/schemas/CustomerAccount' }
                  }
                }
              ]
            },
            examples: {
              updatedContactInfo: {
                summary: 'Customer after contact information update',
                value: {
                  success: true,
                  data: {
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john.doe@example.com',
                    phoneNumber: '+1-555-987-6543',
                    address: '789 Pine Street, Apt 4B',
                    city: 'Chicago',
                    state: 'IL',
                    country: 'USA',
                    dateCreated: '2024-01-15T10:30:00.000Z'
                  }
                }
              },
              updatedNameAndEmail: {
                summary: 'Customer after name and email update',
                value: {
                  success: true,
                  data: {
                    id: '456e7890-f12b-34c5-d678-901234567890',
                    firstName: 'Jonathan',
                    lastName: 'Smith-Johnson',
                    email: 'jonathan.smith-johnson@newcompany.com',
                    phoneNumber: '+1-555-987-6543',
                    address: '456 Business Plaza, Suite 200',
                    city: 'San Francisco',
                    state: 'CA',
                    country: 'USA',
                    dateCreated: '2024-01-10T08:15:30.000Z'
                  }
                }
              }
            }
          },
        },
      },
      CustomersList: {
        description: 'Complete list of all customer accounts in the system',
        content: {
          'application/json': {
            schema: {
              allOf: [
                { $ref: '#/components/schemas/SuccessResponse' },
                {
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/CustomerAccount' }
                    }
                  }
                }
              ]
            },
            examples: {
              diverseCustomerList: {
                summary: 'Diverse list of customers',
                value: {
                  success: true,
                  data: [
                    {
                      id: '123e4567-e89b-12d3-a456-426614174000',
                      firstName: 'John',
                      lastName: 'Doe',
                      email: 'john.doe@example.com',
                      phoneNumber: '+1-555-123-4567',
                      address: '123 Main St',
                      city: 'New York',
                      state: 'NY',
                      country: 'USA',
                      dateCreated: '2024-01-15T10:30:00.000Z'
                    },
                    {
                      id: '456e7890-f12b-34c5-d678-901234567890',
                      firstName: 'Sarah',
                      lastName: 'Johnson',
                      email: 'sarah.johnson@techcorp.com',
                      phoneNumber: '+1-555-987-6543',
                      address: '456 Business Plaza, Suite 200',
                      city: 'San Francisco',
                      state: 'CA',
                      country: 'USA',
                      dateCreated: '2024-01-12T14:22:15.000Z'
                    },
                    {
                      id: '789abcde-f012-3456-7890-abcdef123456',
                      firstName: 'Pierre',
                      lastName: 'Dubois',
                      email: 'pierre.dubois@email.fr',
                      phoneNumber: '+33-1-23-45-67-89',
                      address: '15 Rue de la Paix',
                      city: 'Paris',
                      state: 'Île-de-France',
                      country: 'France',
                      dateCreated: '2024-01-08T14:22:10.000Z'
                    },
                    {
                      id: '987fcdeb-51d2-43a1-b789-123456789abc',
                      firstName: 'Jane',
                      lastName: 'Smith',
                      email: 'jane.smith@example.com',
                      phoneNumber: null,
                      address: null,
                      city: null,
                      state: null,
                      country: null,
                      dateCreated: '2024-01-10T08:15:00.000Z'
                    }
                  ]
                }
              },
              emptyList: {
                summary: 'Empty customer list',
                value: {
                  success: true,
                  data: []
                }
              },
              singleCustomer: {
                summary: 'List with single customer',
                value: {
                  success: true,
                  data: [
                    {
                      id: '123e4567-e89b-12d3-a456-426614174000',
                      firstName: 'Alice',
                      lastName: 'Williams',
                      email: 'alice.williams@startup.io',
                      phoneNumber: '+1-555-444-3333',
                      address: '789 Innovation Drive',
                      city: 'Austin',
                      state: 'TX',
                      country: 'USA',
                      dateCreated: '2024-01-16T09:45:30.000Z'
                    }
                  ]
                }
              }
            }
          },
        },
      },
      // Error responses
      ValidationError: {
        description: 'Request validation failed - invalid input data or missing required fields',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            examples: {
              detailedFieldValidation: {
                summary: 'Detailed field validation errors',
                value: {
                  success: false,
                  error: {
                    message: 'Validation failed for 3 field(s)',
                    code: 'VALIDATION_ERROR',
                    details: [
                      {
                        field: 'firstName',
                        message: 'First name is required',
                        code: 'too_small',
                        value: ''
                      },
                      {
                        field: 'email',
                        message: 'Invalid email format',
                        code: 'invalid_string',
                        value: 'invalid-email'
                      },
                      {
                        field: 'lastName',
                        message: 'Last name must not be empty',
                        code: 'too_small',
                        value: ''
                      }
                    ]
                  }
                }
              },
              singleFieldValidation: {
                summary: 'Single field validation error',
                value: {
                  success: false,
                  error: {
                    message: 'Invalid email format',
                    code: 'VALIDATION_ERROR',
                    details: [
                      {
                        field: 'email',
                        message: 'Invalid email format',
                        code: 'invalid_string',
                        value: 'not-an-email'
                      }
                    ]
                  }
                }
              },
              invalidUuid: {
                summary: 'Invalid UUID parameter',
                value: {
                  success: false,
                  error: {
                    message: 'Invalid customer ID format',
                    code: 'VALIDATION_ERROR',
                    details: [
                      {
                        field: 'id',
                        message: 'Invalid UUID format',
                        code: 'invalid_string',
                        value: 'not-a-uuid'
                      }
                    ]
                  }
                }
              }
            }
          },
        },
      },
      NotFoundError: {
        description: 'Requested resource was not found',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            examples: {
              customerNotFound: {
                summary: 'Customer not found',
                value: {
                  success: false,
                  error: {
                    message: 'Customer not found',
                    code: 'NOT_FOUND'
                  }
                }
              }
            }
          },
        },
      },
      ConflictError: {
        description: 'Resource conflict - typically duplicate email address',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            examples: {
              duplicateEmail: {
                summary: 'Duplicate email address',
                value: {
                  success: false,
                  error: {
                    message: 'Email address already exists',
                    code: 'CONFLICT',
                    details: 'This operation conflicts with existing data. Please check for duplicate values.'
                  }
                }
              }
            }
          },
        },
      },
      DatabaseError: {
        description: 'Database operation failed',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            examples: {
              databaseError: {
                summary: 'Database connection or query error',
                value: {
                  success: false,
                  error: {
                    message: 'Database operation failed',
                    code: 'DATABASE_ERROR',
                    details: 'A database operation failed. Please try again later.'
                  }
                }
              }
            }
          },
        },
      },
      InternalServerError: {
        description: 'Unexpected server error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
            examples: {
              genericError: {
                summary: 'Generic server error',
                value: {
                  success: false,
                  error: {
                    message: 'Internal server error',
                    code: 'INTERNAL_ERROR',
                    details: 'An unexpected error occurred. Please try again later.'
                  }
                }
              }
            }
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Customers',
      description: 'Customer account management operations',
    },
  ],
};

/**
 * swagger-jsdoc configuration options
 */
export const swaggerOptions: swaggerJSDoc.Options = {
  definition: openApiDefinition,
  apis: [
    './src/api/controllers/*.ts', // Path to controller files with JSDoc annotations
    './src/api/routes/*.ts',      // Path to route files (if any)
  ],
};

/**
 * Generate OpenAPI specification using swagger-jsdoc
 */
export function generateOpenAPISpec(): object {
  try {
    return swaggerJSDoc(swaggerOptions);
  } catch (error) {
    console.error('Error generating OpenAPI specification:', error);
    // Return basic specification as fallback
    return openApiDefinition;
  }
}

/**
 * Validate OpenAPI specification structure
 */
export function validateOpenAPISpec(spec: any): boolean {
  try {
    // Basic validation - ensure required OpenAPI 3.0 structure
    return (
      spec &&
      spec.openapi &&
      spec.info &&
      spec.info.title &&
      spec.info.version &&
      spec.paths !== undefined &&
      spec.components !== undefined
    );
  } catch (error) {
    console.error('OpenAPI specification validation failed:', error);
    return false;
  }
}