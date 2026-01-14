import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger'

/**
 * Error handling middleware
 * 
 * This module provides centralized error handling for the Express application.
 * It catches all errors thrown in route handlers and middleware, logs them appropriately,
 * and returns formatted error responses to clients.
 */

/**
 * Custom application error class
 * Used to throw errors with specific HTTP status codes
 */
export class AppError extends Error {
  public statusCode: number
  public isOperational: boolean

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational

    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * Validation error class for input validation failures
 */
export class ValidationError extends AppError {
  public errors: Array<{ field: string; message: string }>

  constructor(errors: Array<{ field: string; message: string }>) {
    super('Validation failed', 400)
    this.errors = errors
  }
}

/**
 * Global error handler middleware
 * 
 * This middleware catches all errors thrown in the application and formats
 * them into appropriate HTTP responses. It distinguishes between operational
 * errors (expected errors like validation failures) and programming errors
 * (unexpected errors like null pointer exceptions).
 * 
 * In development mode, it includes stack traces in the response for debugging.
 * In production, it only sends user-friendly error messages.
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Default to 500 internal server error
  let statusCode = 500
  let message = 'Internal server error'
  let errors: Array<{ field: string; message: string }> | undefined

  // Handle custom AppError instances
  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message

    // Include validation errors if present
    if (err instanceof ValidationError) {
      errors = err.errors
    }
  }

  // Log the error
  if (statusCode >= 500) {
    logger.error('Server error:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userId: req.user?.userId
    })
  } else {
    logger.warn('Client error:', {
      message: err.message,
      url: req.url,
      method: req.method,
      statusCode
    })
  }

  // Prepare error response
  const errorResponse: any = {
    success: false,
    message,
    ...(errors && { errors })
  }

  // Include stack trace in development mode
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack
  }

  // Send error response
  res.status(statusCode).json(errorResponse)
}

/**
 * 404 Not Found handler
 * 
 * This middleware catches requests to undefined routes and returns
 * a 404 error response.
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `Route ${req.method} ${req.url} not found`,
    404
  )
  next(error)
}

/**
 * Async error wrapper
 * 
 * Wraps async route handlers to catch promise rejections and pass them
 * to the error handler middleware. This eliminates the need for try-catch
 * blocks in every async route handler.
 * 
 * @param fn - Async route handler function
 * @returns Wrapped function that catches errors
 * 
 * @example
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await userService.getAll()
 *   res.json(users)
 * }))
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
