import { z } from 'zod'
import { Request, Response, NextFunction } from 'express'
import { ValidationError } from '../middleware/errorHandler'

/**
 * Validation utilities using Zod
 * 
 * This module provides type-safe validation for request data using Zod schemas.
 * It includes middleware to validate request bodies, query parameters, and route params.
 */

/**
 * Validate request body against a Zod schema
 * 
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 * 
 * @example
 * const createUserSchema = z.object({
 *   email: z.string().email(),
 *   name: z.string().min(2)
 * })
 * 
 * router.post('/users', validateBody(createUserSchema), createUser)
 */
export const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body)
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
        next(new ValidationError(errors))
      } else {
        next(error)
      }
    }
  }
}

/**
 * Validate query parameters against a Zod schema
 */
export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query)
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
        next(new ValidationError(errors))
      } else {
        next(error)
      }
    }
  }
}

/**
 * Validate route parameters against a Zod schema
 */
export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.params = schema.parse(req.params)
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
        next(new ValidationError(errors))
      } else {
        next(error)
      }
    }
  }
}
