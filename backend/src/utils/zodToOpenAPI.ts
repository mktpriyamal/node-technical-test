import { z } from 'zod';
import { createCustomerSchema, updateCustomerSchema } from '../services/validation.js';

/**
 * OpenAPI schema representation
 */
export interface OpenAPISchema {
  type?: string;
  format?: string;
  description?: string;
  example?: any;
  enum?: any[];
  items?: OpenAPISchema;
  properties?: Record<string, OpenAPISchema>;
  required?: string[];
  nullable?: boolean;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  oneOf?: OpenAPISchema[];
  anyOf?: OpenAPISchema[];
  allOf?: OpenAPISchema[];
  $ref?: string;
}

/**
 * Convert a Zod schema to OpenAPI schema format
 */
export function convertZodSchema(zodSchema: z.ZodSchema): OpenAPISchema {
  return convertZodType(zodSchema._def);
}

/**
 * Internal function to convert Zod type definitions to OpenAPI schema
 */
function convertZodType(zodDef: any): OpenAPISchema {
  // Handle the new Zod structure where type is in _def.type instead of _def.typeName
  const typeName = zodDef.typeName || zodDef.type;

  switch (typeName) {
    case 'ZodString':
    case 'string':
      return convertZodString(zodDef);
    
    case 'ZodNumber':
    case 'number':
      return convertZodNumber(zodDef);
    
    case 'ZodBoolean':
    case 'boolean':
      return { type: 'boolean' };
    
    case 'ZodDate':
    case 'date':
      return {
        type: 'string',
        format: 'date-time',
      };
    
    case 'ZodArray':
    case 'array':
      return {
        type: 'array',
        items: convertZodType(zodDef.type?._def || zodDef.element?._def),
      };
    
    case 'ZodObject':
    case 'object':
      return convertZodObject(zodDef);
    
    case 'ZodOptional':
    case 'optional':
      return {
        ...convertZodType(zodDef.innerType?._def || zodDef.innerType?.def),
      };
    
    case 'ZodNullable':
    case 'nullable':
      return {
        ...convertZodType(zodDef.innerType?._def || zodDef.innerType?.def),
        nullable: true,
      };
    
    case 'ZodUnion':
    case 'union':
      return {
        oneOf: (zodDef.options || []).map((option: any) => convertZodType(option._def || option.def)),
      };
    
    case 'ZodEnum':
    case 'enum':
      return {
        type: 'string',
        enum: zodDef.values,
      };
    
    case 'ZodLiteral':
    case 'literal':
      return {
        type: typeof zodDef.value,
        enum: [zodDef.value],
      };
    
    default:
      console.warn(`Unsupported Zod type: ${typeName}`);
      return { type: 'string' }; // Fallback to string
  }
}

/**
 * Convert ZodString to OpenAPI schema
 */
function convertZodString(zodDef: any): OpenAPISchema {
  const schema: OpenAPISchema = { type: 'string' };
  
  // Handle format from the new Zod structure
  if (zodDef.format) {
    schema.format = zodDef.format;
  }
  
  // Handle minLength from the new Zod structure
  if (zodDef.minLength !== null && zodDef.minLength !== undefined) {
    schema.minLength = zodDef.minLength;
  }
  
  // Handle maxLength from the new Zod structure
  if (zodDef.maxLength !== null && zodDef.maxLength !== undefined) {
    schema.maxLength = zodDef.maxLength;
  }
  
  // Check for validation checks in the old format
  if (zodDef.checks) {
    for (const check of zodDef.checks) {
      // Handle nested check structure
      const checkDef = check.def || check;
      
      if (checkDef.format) {
        schema.format = checkDef.format;
      }
      
      switch (check.kind || checkDef.check) {
        case 'email':
        case 'string_format':
          if (checkDef.format === 'email') {
            schema.format = 'email';
          }
          break;
        case 'url':
          schema.format = 'uri';
          break;
        case 'uuid':
          schema.format = 'uuid';
          break;
        case 'min':
          schema.minLength = check.value || checkDef.value;
          break;
        case 'max':
          schema.maxLength = check.value || checkDef.value;
          break;
        case 'regex':
          schema.pattern = (check.regex || checkDef.pattern)?.source;
          break;
      }
    }
  }
  
  return schema;
}

/**
 * Convert ZodNumber to OpenAPI schema
 */
function convertZodNumber(zodDef: any): OpenAPISchema {
  const schema: OpenAPISchema = { type: 'number' };
  
  if (zodDef.checks) {
    for (const check of zodDef.checks) {
      switch (check.kind) {
        case 'int':
          schema.type = 'integer';
          break;
        case 'min':
          schema.minimum = check.value;
          break;
        case 'max':
          schema.maximum = check.value;
          break;
      }
    }
  }
  
  return schema;
}

/**
 * Convert ZodObject to OpenAPI schema
 */
function convertZodObject(zodDef: any): OpenAPISchema {
  const properties: Record<string, OpenAPISchema> = {};
  const required: string[] = [];
  
  // Handle both old and new Zod structure
  const shape = typeof zodDef.shape === 'function' ? zodDef.shape() : zodDef.shape;
  
  // Process each property in the object
  for (const [key, value] of Object.entries(shape)) {
    const zodValue = value as any;
    
    // Handle the new Zod structure
    const def = zodValue._def || zodValue.def || zodValue;
    properties[key] = convertZodType(def);
    
    // Check if field is required (not optional or nullable)
    if (!isOptionalOrNullable(def)) {
      required.push(key);
    }
  }
  
  const schema: OpenAPISchema = {
    type: 'object',
    properties,
  };
  
  if (required.length > 0) {
    schema.required = required;
  }
  
  return schema;
}

/**
 * Check if a Zod type is optional or nullable
 */
function isOptionalOrNullable(zodDef: any): boolean {
  const typeName = zodDef.typeName || zodDef.type;
  return (
    typeName === 'ZodOptional' ||
    typeName === 'optional' ||
    typeName === 'ZodNullable' ||
    typeName === 'nullable' ||
    (typeName === 'ZodDefault' && isOptionalOrNullable(zodDef.innerType?._def || zodDef.innerType?.def))
  );
}

/**
 * Generate OpenAPI component schemas from existing Zod validation schemas
 */
export function generateComponentSchemas(): Record<string, OpenAPISchema> {
  const schemas: Record<string, OpenAPISchema> = {};
  
  try {
    // Convert CreateCustomerData schema
    schemas.CreateCustomerData = convertZodSchema(createCustomerSchema);
    
    // Convert UpdateCustomerData schema
    schemas.UpdateCustomerData = convertZodSchema(updateCustomerSchema);
    
    // Add examples to the schemas
    addExamplesToSchemas(schemas);
    
  } catch (error) {
    console.error('Error generating component schemas:', error);
  }
  
  return schemas;
}

/**
 * Add example values to generated schemas
 */
function addExamplesToSchemas(schemas: Record<string, OpenAPISchema>): void {
  // Add examples for CreateCustomerData
  if (schemas.CreateCustomerData?.properties) {
    const props = schemas.CreateCustomerData.properties;
    if (props.firstName) props.firstName.example = 'John';
    if (props.lastName) props.lastName.example = 'Doe';
    if (props.email) props.email.example = 'john.doe@example.com';
    if (props.phoneNumber) props.phoneNumber.example = '+1-555-123-4567';
    if (props.address) props.address.example = '123 Main St';
    if (props.city) props.city.example = 'New York';
    if (props.state) props.state.example = 'NY';
    if (props.country) props.country.example = 'USA';
  }
  
  // Add examples for UpdateCustomerData
  if (schemas.UpdateCustomerData?.properties) {
    const props = schemas.UpdateCustomerData.properties;
    if (props.firstName) props.firstName.example = 'John';
    if (props.lastName) props.lastName.example = 'Doe';
    if (props.email) props.email.example = 'john.doe@example.com';
    if (props.phoneNumber) props.phoneNumber.example = '+1-555-123-4567';
    if (props.address) props.address.example = '123 Main St';
    if (props.city) props.city.example = 'New York';
    if (props.state) props.state.example = 'NY';
    if (props.country) props.country.example = 'USA';
  }
}

/**
 * Merge generated schemas with base OpenAPI configuration
 */
export function mergeGeneratedSchemas(
  baseSchemas: Record<string, OpenAPISchema>,
  generatedSchemas: Record<string, OpenAPISchema>
): Record<string, OpenAPISchema> {
  return {
    ...baseSchemas,
    ...generatedSchemas,
  };
}

/**
 * Validate that a generated schema is valid OpenAPI format
 */
export function validateGeneratedSchema(schema: OpenAPISchema): boolean {
  try {
    // Basic validation - ensure schema has required properties
    if (!schema.type && !schema.$ref && !schema.oneOf && !schema.anyOf && !schema.allOf) {
      return false;
    }
    
    // If it's an object, ensure properties are defined
    if (schema.type === 'object' && !schema.properties) {
      return false;
    }
    
    // If it's an array, ensure items are defined
    if (schema.type === 'array' && !schema.items) {
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Schema validation error:', error);
    return false;
  }
}

/**
 * Get schema description based on field name and type
 */
export function getSchemaDescription(fieldName: string, zodDef: any): string {
  const descriptions: Record<string, string> = {
    id: 'Unique identifier',
    firstName: 'Customer first name',
    lastName: 'Customer last name',
    email: 'Customer email address',
    phoneNumber: 'Customer phone number',
    address: 'Customer street address',
    city: 'Customer city',
    state: 'Customer state or province',
    country: 'Customer country',
    dateCreated: 'Account creation timestamp',
  };
  
  return descriptions[fieldName] || `${fieldName} field`;
}

/**
 * Convert Zod error messages to OpenAPI validation descriptions
 */
export function convertZodErrorToDescription(zodSchema: z.ZodSchema): Record<string, string> {
  const descriptions: Record<string, string> = {};
  
  try {
    // Try to parse with invalid data to get error messages
    const result = zodSchema.safeParse({});
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const path = issue.path.join('.');
        descriptions[path] = issue.message;
      });
    }
  } catch (error) {
    console.warn('Could not extract Zod error descriptions:', error);
  }
  
  return descriptions;
}