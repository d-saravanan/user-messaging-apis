import { Request, Response } from 'express'
import { z } from 'zod'
import userGroupService from '../services/userGroup.service'
import { asyncHandler } from '../middleware/errorHandler'

/**
 * User Group Controller
 * 
 * Handles HTTP requests for user group operations including
 * creating groups, managing members, and retrieving group information.
 */

/**
 * Validation schemas
 */
export const createGroupSchema = z.object({
  name: z.string().min(2, 'Group name must be at least 2 characters'),
  description: z.string().optional()
})

export const updateGroupSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional()
})

export const addMemberSchema = z.object({
  userId: z.number().int().positive()
})

/**
 * Create a new user group
 * 
 * POST /api/groups
 * Requires authentication
 * 
 * Request body:
 * - name: string
 * - description?: string
 * 
 * Response: 201
 * - group: Created group object
 */
export const createGroup = asyncHandler(async (req: Request, res: Response) => {
  const group = await userGroupService.createGroup(req.body)

  res.status(201).json({
    success: true,
    message: 'Group created successfully',
    data: { group }
  })
})

/**
 * Get all groups
 * 
 * GET /api/groups
 * Query params: page, limit
 * Requires authentication
 * 
 * Response: 200
 * - groups: Array of group objects
 * - pagination: Pagination metadata
 */
export const getAllGroups = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10 } = req.query

  const result = await userGroupService.getAllGroups(Number(page), Number(limit))

  res.status(200).json({
    success: true,
    data: result
  })
})

/**
 * Get group by ID
 * 
 * GET /api/groups/:id
 * Query params: includeMembers (boolean)
 * Requires authentication
 * 
 * Response: 200
 * - group: Group object with optional member details
 */
export const getGroupById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const includeMembers = req.query.includeMembers === 'true'

  const group = await userGroupService.getGroupById(Number(id), includeMembers)

  res.status(200).json({
    success: true,
    data: { group }
  })
})

/**
 * Update group
 * 
 * PUT /api/groups/:id
 * Requires authentication
 * 
 * Request body:
 * - name?: string
 * - description?: string
 * 
 * Response: 200
 * - group: Updated group object
 */
export const updateGroup = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  const group = await userGroupService.updateGroup(Number(id), req.body)

  res.status(200).json({
    success: true,
    message: 'Group updated successfully',
    data: { group }
  })
})

/**
 * Delete group
 * 
 * DELETE /api/groups/:id
 * Requires authentication
 * 
 * Response: 200
 * - message: Success message
 */
export const deleteGroup = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  await userGroupService.deleteGroup(Number(id))

  res.status(200).json({
    success: true,
    message: 'Group deleted successfully'
  })
})

/**
 * Add member to group
 * 
 * POST /api/groups/:id/members
 * Requires authentication
 * 
 * Request body:
 * - userId: number
 * 
 * Response: 201
 * - membership: Membership details
 */
export const addMember = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const { userId } = req.body

  const membership = await userGroupService.addMember(Number(id), userId)

  res.status(201).json({
    success: true,
    message: 'Member added successfully',
    data: { membership }
  })
})

/**
 * Remove member from group
 * 
 * DELETE /api/groups/:id/members/:userId
 * Requires authentication
 * 
 * Response: 200
 * - message: Success message
 */
export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  const { id, userId } = req.params

  await userGroupService.removeMember(Number(id), Number(userId))

  res.status(200).json({
    success: true,
    message: 'Member removed successfully'
  })
})

/**
 * Get all members of a group
 * 
 * GET /api/groups/:id/members
 * Requires authentication
 * 
 * Response: 200
 * - members: Array of user objects with join date
 */
export const getGroupMembers = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  const members = await userGroupService.getGroupMembers(Number(id))

  res.status(200).json({
    success: true,
    data: { members }
  })
})
