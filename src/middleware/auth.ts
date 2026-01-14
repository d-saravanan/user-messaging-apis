import { Request, Response, NextFunction } from 'express'
import { verifyToken, JWTPayload } from '../utils/jwt'
import { AppError } from './errorHandler'

/**
 * Authentication middleware
 * 
 * This middleware validates JWT tokens from the Authorization header
 * and attaches the user information to the request object for use in route handlers.
 */

/**
 * Extend Express Request type to include user information
 */
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload
    }
  }
}

/**
 * Extract token from Authorization header
 * Supports both "Bearer <token>" and direct token formats
 * 
 * @param authHeader - Authorization header value
 * @returns JWT token string or null if not found
 */
const extractToken = (authHeader: string | undefined): string | null => {
  if (!authHeader) {
    return null
  }

  // Handle "Bearer <token>" format
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  // Handle direct token format
  return authHeader
}

/**
 * Middleware to authenticate requests using JWT
 * 
 * Validates the JWT token from the Authorization header and attaches
 * the decoded user information to req.user.
 * 
 * @throws AppError with 401 status if token is missing or invalid
 * 
 * @example
 * router.get('/protected', authenticate, (req, res) => {
 *   console.log(req.user.userId) // User ID from token
 * })
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = extractToken(req.headers.authorization)

    if (!token) {
      throw new AppError('Authentication token required', 401)
    }

    const payload = verifyToken(token)
    req.user = payload

    next()
  } catch (error) {
    if (error instanceof AppError) {
      next(error)
    } else if (error instanceof Error) {
      next(new AppError(error.message, 401))
    } else {
      next(new AppError('Authentication failed', 401))
    }
  }
}

/**
 * Optional authentication middleware
 * 
 * Attempts to authenticate the request but does not throw an error
 * if authentication fails. Useful for endpoints that work differently
 * for authenticated vs. unauthenticated users.
 * 
 * @example
 * router.get('/public', optionalAuth, (req, res) => {
 *   if (req.user) {
 *     // User is authenticated
 *   } else {
 *     // User is not authenticated
 *   }
 * })
 */
export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = extractToken(req.headers.authorization)

    if (token) {
      const payload = verifyToken(token)
      req.user = payload
    }

    next()
  } catch (error) {
    // Silently fail - user remains unauthenticated
    next()
  }
}
