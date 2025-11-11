import { Request, Response, NextFunction } from 'express';
import { ValidationError, ValidationErrorDetail, NotFoundError, ConflictError, DatabaseError } from '../types/errors';

export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: ValidationErrorDetail[] | string[] | string | object;
  };
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error('Error:', err);

  // Validation Error - 400
  if (err instanceof ValidationError) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        message: err.message,
        code: 'VALIDATION_ERROR',
      },
    };

    // Add detailed field-level validation information if available
    if (err.details && err.details.length > 0) {
      errorResponse.error.details = err.details;
    }

    res.status(400).json(errorResponse);
    return;
  }

  // Not Found Error - 404
  if (err instanceof NotFoundError) {
    res.status(404).json({
      success: false,
      error: {
        message: err.message,
        code: 'NOT_FOUND',
      },
    } as ErrorResponse);
    return;
  }

  // Conflict Error - 409
  if (err instanceof ConflictError) {
    res.status(409).json({
      success: false,
      error: {
        message: err.message,
        code: 'CONFLICT',
        details: 'This operation conflicts with existing data. Please check for duplicate values.',
      },
    } as ErrorResponse);
    return;
  }

  // Database Error - 500
  if (err instanceof DatabaseError) {
    res.status(500).json({
      success: false,
      error: {
        message: err.message,
        code: 'DATABASE_ERROR',
        details: 'A database operation failed. Please try again later.',
      },
    } as ErrorResponse);
    return;
  }

  // Generic Server Error - 500
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      details: 'An unexpected error occurred. Please try again later.',
    },
  } as ErrorResponse);
}
