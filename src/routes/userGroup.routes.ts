import { Router } from 'express'
import * as userGroupController from '../controllers/userGroup.controller'
import * as messageController from '../controllers/message.controller'
import { authenticate } from '../middleware/auth'
import { validateBody, validateParams, validateQuery } from '../utils/validation'
import { idParamSchema, paginationSchema } from '../controllers/user.controller'

/**
 * User Group Routes
 * 
 * Base path: /api/groups
 * All routes require authentication
 * 
 * Routes:
 * - POST / - Create a new group
 * - GET / - Get all groups (paginated)
 * - GET /:id - Get group by ID
 * - PUT /:id - Update group
 * - DELETE /:id - Delete group
 * - POST /:id/members - Add member to group
 * - DELETE /:id/members/:userId - Remove member from group
 * - GET /:id/members - Get all group members
 * - GET /:groupId/messages - Get group messages
 */

const router = Router()

// All group routes require authentication
router.use(authenticate)

/**
 * POST /api/groups
 * Create a new user group
 */
router.post(
  '/',
  validateBody(userGroupController.createGroupSchema),
  userGroupController.createGroup
)

/**
 * GET /api/groups
 * Get all groups with pagination
 * Query params: page, limit
 */
router.get(
  '/',
  validateQuery(paginationSchema),
  userGroupController.getAllGroups
)

/**
 * GET /api/groups/:id
 * Get specific group by ID
 * Query params: includeMembers (boolean)
 */
router.get(
  '/:id',
  validateParams(idParamSchema),
  userGroupController.getGroupById
)

/**
 * PUT /api/groups/:id
 * Update group information
 */
router.put(
  '/:id',
  validateParams(idParamSchema),
  validateBody(userGroupController.updateGroupSchema),
  userGroupController.updateGroup
)

/**
 * DELETE /api/groups/:id
 * Delete a group
 */
router.delete(
  '/:id',
  validateParams(idParamSchema),
  userGroupController.deleteGroup
)

/**
 * POST /api/groups/:id/members
 * Add a member to the group
 */
router.post(
  '/:id/members',
  validateParams(idParamSchema),
  validateBody(userGroupController.addMemberSchema),
  userGroupController.addMember
)

/**
 * DELETE /api/groups/:id/members/:userId
 * Remove a member from the group
 */
router.delete(
  '/:id/members/:userId',
  userGroupController.removeMember
)

/**
 * GET /api/groups/:id/members
 * Get all members of a group
 */
router.get(
  '/:id/members',
  validateParams(idParamSchema),
  userGroupController.getGroupMembers
)

/**
 * GET /api/groups/:groupId/messages
 * Get all messages sent to a group
 * Query params: page, limit
 */
router.get(
  '/:groupId/messages',
  validateQuery(paginationSchema),
  messageController.getGroupMessages
)

export default router
