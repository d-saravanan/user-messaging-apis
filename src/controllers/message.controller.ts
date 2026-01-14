import { Request, Response } from 'express'
import { z } from 'zod'
import messageService from '../services/message.service'
import { asyncHandler } from '../middleware/errorHandler'

/**
 * Message Controller
 * 
 * Handles HTTP requests for message operations including
 * sending, retrieving, and managing messages.
 */

/**
 * Validation schemas
 */
export const sendMessageSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  content: z.string().min(1, 'Content is required'),
  recipientId: z.number().int().positive().optional(),
  groupId: z.number().int().positive().optional()
}).refine(
  data => (data.recipientId && !data.groupId) || (!data.recipientId && data.groupId),
  { message: 'Message must have either recipientId or groupId, but not both' }
)

export const messageQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  unreadOnly: z.enum(['true', 'false']).transform(val => val === 'true').optional()
})

/**
 * Send a new message
 * 
 * POST /api/messages
 * Requires authentication
 * 
 * Request body:
 * - subject: string
 * - content: string
 * - recipientId?: number (for direct messages)
 * - groupId?: number (for group messages)
 * 
 * Response: 201
 * - message: Created message object
 */
export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const senderId = req.user!.userId

  const message = await messageService.sendMessage(senderId, req.body)

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: { message }
  })
})

/**
 * Get user's messages (inbox)
 * 
 * GET /api/messages
 * Query params: page, limit, unreadOnly
 * Requires authentication
 * 
 * Returns messages sent to the user directly or to groups they belong to
 * 
 * Response: 200
 * - messages: Array of message objects
 * - pagination: Pagination metadata
 */
export const getUserMessages = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { page = 1, limit = 10, unreadOnly = false } = req.query

  const result = await messageService.getUserMessages(
    userId,
    Number(page),
    Number(limit),
    Boolean(unreadOnly)
  )

  res.status(200).json({
    success: true,
    data: result
  })
})

/**
 * Get sent messages
 * 
 * GET /api/messages/sent
 * Query params: page, limit
 * Requires authentication
 * 
 * Response: 200
 * - messages: Array of sent message objects
 * - pagination: Pagination metadata
 */
export const getSentMessages = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { page = 1, limit = 10 } = req.query

  const result = await messageService.getSentMessages(
    userId,
    Number(page),
    Number(limit)
  )

  res.status(200).json({
    success: true,
    data: result
  })
})

/**
 * Get message by ID
 * 
 * GET /api/messages/:id
 * Requires authentication
 * User must have permission to view the message
 * 
 * Response: 200
 * - message: Message object
 */
export const getMessageById = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { id } = req.params

  const message = await messageService.getMessageById(Number(id), userId)

  res.status(200).json({
    success: true,
    data: { message }
  })
})

/**
 * Mark message as read
 * 
 * PATCH /api/messages/:id/read
 * Requires authentication
 * User must be the recipient or a group member
 * 
 * Response: 200
 * - message: Updated message object
 */
export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { id } = req.params

  const message = await messageService.markAsRead(Number(id), userId)

  res.status(200).json({
    success: true,
    message: 'Message marked as read',
    data: { message }
  })
})

/**
 * Delete message
 * 
 * DELETE /api/messages/:id
 * Requires authentication
 * Only the sender can delete their own messages
 * 
 * Response: 200
 * - message: Success message
 */
export const deleteMessage = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { id } = req.params

  await messageService.deleteMessage(Number(id), userId)

  res.status(200).json({
    success: true,
    message: 'Message deleted successfully'
  })
})

/**
 * Get unread message count
 * 
 * GET /api/messages/unread/count
 * Requires authentication
 * 
 * Response: 200
 * - count: Number of unread messages
 */
export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId

  const count = await messageService.getUnreadCount(userId)

  res.status(200).json({
    success: true,
    data: { count }
  })
})

/**
 * Get group messages
 * 
 * GET /api/groups/:groupId/messages
 * Query params: page, limit
 * Requires authentication
 * User must be a member of the group
 * 
 * Response: 200
 * - messages: Array of group message objects
 * - pagination: Pagination metadata
 */
export const getGroupMessages = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId
  const { groupId } = req.params
  const { page = 1, limit = 10 } = req.query

  const result = await messageService.getGroupMessages(
    Number(groupId),
    userId,
    Number(page),
    Number(limit)
  )

  res.status(200).json({
    success: true,
    data: result
  })
})
