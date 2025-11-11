export interface ValidationErrorDetail {
  field: string;
  message: string;
  code: string;
  value?: unknown;
}

export class ValidationError extends Error {
  public details: ValidationErrorDetail[];

  constructor(message: string, details?: ValidationErrorDetail[]) {
    super(message);
    this.name = 'ValidationError';
    this.details = details || [];
  }

  static fromZodError(zodError: any): ValidationError {
    const details: ValidationErrorDetail[] = zodError.issues.map((issue: any) => ({
      field: issue.path.join('.') || 'root',
      message: issue.message,
      code: issue.code,
      value: issue.received
    }));

    const message = details.length === 1 
      ? details[0].message 
      : `Validation failed for ${details.length} field(s)`;

    return new ValidationError(message, details);
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class DatabaseError extends Error {
  constructor(message: string, public originalError?: unknown) {
    super(message);
    this.name = 'DatabaseError';
  }
}
