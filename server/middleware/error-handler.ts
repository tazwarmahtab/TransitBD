import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import pg from 'pg';
const { DatabaseError } = pg;
import { DrizzleError } from 'drizzle-orm';

// Custom error class for application errors
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code: string = 'INTERNAL_ERROR',
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// Predefined error types
export const ErrorTypes = {
  VALIDATION: (message: string, details?: any) => new AppError(400, message, 'VALIDATION_ERROR', details),
  AUTHENTICATION: (message: string) => new AppError(401, message, 'AUTHENTICATION_ERROR'),
  AUTHORIZATION: (message: string) => new AppError(403, message, 'AUTHORIZATION_ERROR'),
  NOT_FOUND: (message: string) => new AppError(404, message, 'NOT_FOUND_ERROR'),
  CONFLICT: (message: string) => new AppError(409, message, 'CONFLICT_ERROR'),
  RATE_LIMIT: (message: string) => new AppError(429, message, 'RATE_LIMIT_ERROR'),
  DATABASE: (message: string) => new AppError(500, message, 'DATABASE_ERROR'),
  INTERNAL: (message: string) => new AppError(500, message, 'INTERNAL_ERROR'),
};

// Error handler middleware
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log the error for debugging
  console.error('Error:', {
    name: err.name,
    message: err.message,
    code: err instanceof AppError ? err.code : undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });

  // Standard error response format
  const formatError = (status: number, code: string, message: string, details?: any) => ({
    status: 'error',
    code,
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });

  // Handle validation errors (Zod)
  if (err instanceof ZodError) {
    return res.status(400).json(formatError(
      400,
      'VALIDATION_ERROR',
      'Validation failed',
      err.errors
    ));
  }

  // Handle database errors
  if (err instanceof DatabaseError || err instanceof DrizzleError) {
    const message = process.env.NODE_ENV === 'production' 
      ? 'Database operation failed'
      : err.message;
    return res.status(500).json(formatError(500, 'DATABASE_ERROR', message));
  }

  // Handle known application errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(formatError(
      err.statusCode,
      err.code,
      err.message,
      err.details
    ));
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(formatError(
      401,
      'INVALID_TOKEN',
      'Invalid authentication token'
    ));
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(formatError(
      401,
      'TOKEN_EXPIRED',
      'Authentication token has expired'
    ));
  }

  // Handle unexpected errors
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  return res.status(statusCode).json(formatError(
    statusCode,
    'INTERNAL_ERROR',
    process.env.NODE_ENV === 'production' 
      ? 'Internal server error'
      : err.message
  ));
};
