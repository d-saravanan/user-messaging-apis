import { Router } from 'express'
import * as authController from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth'
import { validateBody } from '../utils/validation'

/**
 * Authentication Routes
 * 
 * Base path: /api/auth
 * 
 * Routes:
 * - POST /register - Register a new user
 * - POST /login - Login user
 * - GET /me - Get current user profile (protected)
 */

const router = Router()

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post(
  '/register',
  validateBody(authController.registerSchema),
  authController.register
)

/**
 * POST /api/auth/login
 * Authenticate user and receive JWT token
 */
router.post(
  '/login',
  validateBody(authController.loginSchema),
  authController.login
)

/**
 * GET /api/auth/me
 * Get current authenticated user's profile
 * Requires: JWT authentication
 */
router.get(
  '/me',
  authenticate,
  authController.getCurrentUser
)

export default router
