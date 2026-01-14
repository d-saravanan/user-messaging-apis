import { Router } from 'express'
import * as messageController from '../controllers/message.controller'
import { authenticate } from '../middleware/auth'
import { validateBody, validateParams, validateQuery } from '../utils/validation'
import { idParamSchema } from '../controllers/user.controller'

/**
 * Message Routes
 * 
 * Base path: /api/messages
 * All routes require authentication
 * 
 * Routes:
 * - POST / - Send a new message
 * - GET / - Get user's messages (inbox)
 * - GET /sent - Get sent messages
 * - GET /unread/count - Get unread message count
 * - GET /:id - Get message by ID
 * - PATCH /:id/read - Mark message as read
 * - DELETE /:id - Delete message
 */

const router = Router()

// All message routes require authentication
router.use(authenticate)

/**
 * GET /api/messages/unread/count
 * Get count of unread messages
 * Note: This must come before /:id route to avoid conflicts
 */
router.get(
  '/unread/count',
  messageController.getUnreadCount
)

/**
 * GET /api/messages/sent
 * Get messages sent by the user
 * Query params: page, limit
 */
router.get(
  '/sent',
  validateQuery(messageController.messageQuerySchema),
  messageController.getSentMessages
)

/**
 * POST /api/messages
 * Send a new message to a user or group
 */
router.post(
  '/',
  validateBody(messageController.sendMessageSchema),
  messageController.sendMessage
)

/**
 * GET /api/messages
 * Get user's received messages (inbox)
 * Query params: page, limit, unreadOnly
 */
router.get(
  '/',
  validateQuery(messageController.messageQuerySchema),
  messageController.getUserMessages
)

/**
 * GET /api/messages/:id
 * Get specific message by ID
 * User must have permission to view the message
 */
router.get(
  '/:id',
  validateParams(idParamSchema),
  messageController.getMessageById
)

/**
 * PATCH /api/messages/:id/read
 * Mark a message as read
 * User must be the recipient or a group member
 */
router.patch(
  '/:id/read',
  validateParams(idParamSchema),
  messageController.markAsRead
)

/**
 * DELETE /api/messages/:id
 * Delete a message
 * Only the sender can delete their own messages
 */
router.delete(
  '/:id',
  validateParams(idParamSchema),
  messageController.deleteMessage
)

export default router
