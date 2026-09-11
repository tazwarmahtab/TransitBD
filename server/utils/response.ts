import { Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../middleware/error-handler';

interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  code?: string;
}

export async function safeAsync<T>(
  res: Response,
  promise: Promise<T>,
  schema?: ZodSchema<T>
): Promise<void> {
  try {
    const data = await promise;
    
    // Validate response data if schema is provided
    if (schema) {
      const validated = schema.parse(data);
      sendSuccess(res, validated);
    } else {
      sendSuccess(res, data);
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, 'Operation failed', 'OPERATION_FAILED', error);
  }
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message?: string
): void {
  const response: ApiResponse<T> = {
    status: 'success',
    data,
    ...(message && { message })
  };
  res.json(response);
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  code?: string
): void {
  const response: ApiResponse<never> = {
    status: 'error',
    message,
    ...(code && { code })
  };
  res.status(statusCode).json(response);
}