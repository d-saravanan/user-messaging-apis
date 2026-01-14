import { Request, Response } from 'express'
import { z } from 'zod'
import userService from '../services/user.service'
import { asyncHandler } from '../middleware/errorHandler'

/**
 * Authentication Controller
 * 
 * Handles HTTP requests for authentication operations including
 * user registration and login.
 */

/**
 * Validation schemas for authentication requests
 */
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters')
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
})

/**
 * Register a new user
 * 
 * POST /api/auth/register
 * 
 * Request body:
 * - email: string
 * - password: string
 * - name: string
 * 
 * Response: 201
 * - user: User object (without password)
 * - token: JWT authentication token
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.register(req.body)

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: result
  })
})

/**
 * Login user
 * 
 * POST /api/auth/login
 * 
 * Request body:
 * - email: string
 * - password: string
 * 
 * Response: 200
 * - user: User object (without password)
 * - token: JWT authentication token
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.login(req.body)

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result
  })
})

/**
 * Get current user profile
 * 
 * GET /api/auth/me
 * Requires authentication
 * 
 * Response: 200
 * - user: Current user object
 */
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const user = await userService.getUserById(userId)

  res.status(200).json({
    success: true,
    data: { user }
  })
})
