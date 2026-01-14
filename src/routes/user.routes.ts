import { Router } from 'express'
import * as userController from '../controllers/user.controller'
import { authenticate } from '../middleware/auth'
import { validateBody, validateParams, validateQuery } from '../utils/validation'

/**
 * User Routes
 * 
 * Base path: /api/users
 * All routes require authentication
 * 
 * Routes:
 * - GET / - Get all users (paginated)
 * - GET /:id - Get user by ID
 * - PUT /:id - Update user (own profile only)
 * - DELETE /:id - Delete user (own account only)
 * - GET /:id/groups - Get user's groups
 */

const router = Router()

// All user routes require authentication
router.use(authenticate)

/**
 * GET /api/users
 * Get all users with pagination
 * Query params: page, limit
 */
router.get(
  '/',
  validateQuery(userController.paginationSchema),
  userController.getAllUsers
)

/**
 * GET /api/users/:id
 * Get specific user by ID
 */
router.get(
  '/:id',
  validateParams(userController.idParamSchema),
  userController.getUserById
)

/**
 * PUT /api/users/:id
 * Update user profile
 * Users can only update their own profile
 */
router.put(
  '/:id',
  validateParams(userController.idParamSchema),
  validateBody(userController.updateUserSchema),
  userController.updateUser
)

/**
 * DELETE /api/users/:id
 * Delete user account
 * Users can only delete their own account
 */
router.delete(
  '/:id',
  validateParams(userController.idParamSchema),
  userController.deleteUser
)

/**
 * GET /api/users/:id/groups
 * Get all groups that the user belongs to
 */
router.get(
  '/:id/groups',
  validateParams(userController.idParamSchema),
  userController.getUserGroups
)

export default router
