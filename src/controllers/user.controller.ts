import { Request, Response } from 'express'
import { z } from 'zod'
import userService from '../services/user.service'
import { asyncHandler } from '../middleware/errorHandler'

/**
 * User Controller
 * 
 * Handles HTTP requests for user management operations.
 */

/**
 * Validation schemas
 */
export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  isActive: z.boolean().optional()
})

export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional()
})

export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/).transform(Number)
})

/**
 * Get all users
 * 
 * GET /api/users
 * Query params: page, limit
 * Requires authentication
 * 
 * Response: 200
 * - users: Array of user objects
 * - pagination: Pagination metadata
 */
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10 } = req.query

  const result = await userService.getAllUsers(Number(page), Number(limit))

  res.status(200).json({
    success: true,
    data: result
  })
})

/**
 * Get user by ID
 * 
 * GET /api/users/:id
 * Requires authentication
 * 
 * Response: 200
 * - user: User object
 */
export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  const user = await userService.getUserById(Number(id))

  res.status(200).json({
    success: true,
    data: { user }
  })
})

/**
 * Update user
 * 
 * PUT /api/users/:id
 * Requires authentication
 * Only users can update their own profile
 * 
 * Request body:
 * - name?: string
 * - email?: string
 * - isActive?: boolean
 * 
 * Response: 200
 * - user: Updated user object
 */
export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const userId = req.user!.userId

  // Users can only update their own profile
  if (Number(id) !== userId) {
    res.status(403).json({
      success: false,
      message: 'You can only update your own profile'
    })
    return
  }

  const user = await userService.updateUser(Number(id), req.body)

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: { user }
  })
})

/**
 * Delete user
 * 
 * DELETE /api/users/:id
 * Requires authentication
 * Only users can delete their own account
 * 
 * Response: 200
 * - message: Success message
 */
export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const userId = req.user!.userId

  // Users can only delete their own account
  if (Number(id) !== userId) {
    res.status(403).json({
      success: false,
      message: 'You can only delete your own account'
    })
    return
  }

  await userService.deleteUser(Number(id))

  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  })
})

/**
 * Get user's groups
 * 
 * GET /api/users/:id/groups
 * Requires authentication
 * 
 * Response: 200
 * - groups: Array of groups the user belongs to
 */
export const getUserGroups = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  const groups = await userService.getUserGroups(Number(id))

  res.status(200).json({
    success: true,
    data: { groups }
  })
})
