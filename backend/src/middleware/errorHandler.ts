import { Request, Response, NextFunction } from 'express';
import { ValidationError, NotFoundError, ConflictError, DatabaseError } from '../types/errors';

export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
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
    res.status(400).json({
      success: false,
      error: {
        message: err.message,
        code: 'VALIDATION_ERROR',
      },
    } as ErrorResponse);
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
    },
  } as ErrorResponse);
}
