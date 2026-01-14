import prisma from '../config/database'
import { AppError } from '../middleware/errorHandler'
import userGroupService from './userGroup.service'

/**
 * Message Service
 * 
 * This service handles all business logic related to messages including
 * sending messages to users or groups, retrieving messages, and marking as read.
 * 
 * Messages can be sent either to:
 * - A specific user (direct message)
 * - A user group (group message - visible to all members)
 */

export interface CreateMessageDto {
  subject: string
  content: string
  recipientId?: number  // For direct messages
  groupId?: number      // For group messages
}

export interface UpdateMessageDto {
  isRead?: boolean
}

export class MessageService {
  /**
   * Send a new message
   * 
   * A message must have either a recipientId OR a groupId, but not both.
   * If sending to a group, verifies the sender is a member of that group.
   * 
   * @param senderId - ID of user sending the message
   * @param data - Message data
   * @returns Created message
   * @throws AppError if validation fails or user lacks permission
   */
  async sendMessage(senderId: number, data: CreateMessageDto) {
    // Validate that exactly one of recipientId or groupId is provided
    if (!data.recipientId && !data.groupId) {
      throw new AppError('Message must have either recipientId or groupId', 400)
    }

    if (data.recipientId && data.groupId) {
      throw new AppError('Message cannot have both recipientId and groupId', 400)
    }

    // If sending to a user, verify recipient exists
    if (data.recipientId) {
      const recipient = await prisma.user.findUnique({
        where: { id: data.recipientId }
      })

      if (!recipient) {
        throw new AppError('Recipient not found', 404)
      }

      if (!recipient.isActive) {
        throw new AppError('Recipient account is inactive', 400)
      }
    }

    // If sending to a group, verify group exists and sender is a member
    if (data.groupId) {
      const group = await prisma.userGroup.findUnique({
        where: { id: data.groupId }
      })

      if (!group) {
        throw new AppError('Group not found', 404)
      }

      // Verify sender is a member of the group
      const isMember = await userGroupService.isMember(data.groupId, senderId)
      if (!isMember) {
        throw new AppError('You must be a member of the group to send messages', 403)
      }
    }

    // Create the message
    const message = await prisma.message.create({
      data: {
        subject: data.subject,
        content: data.content,
        senderId,
        recipientId: data.recipientId,
        groupId: data.groupId
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        recipient: data.recipientId ? {
          select: {
            id: true,
            email: true,
            name: true
          }
        } : false,
        group: data.groupId ? {
          select: {
            id: true,
            name: true,
            description: true
          }
        } : false
      }
    })

    return message
  }

  /**
   * Get all messages for a user
   * 
   * Returns messages that are either:
   * 1. Directly sent to the user (recipientId matches)
   * 2. Sent to a group the user is a member of
   * 
   * @param userId - User ID
   * @param page - Page number
   * @param limit - Items per page
   * @param unreadOnly - Filter for unread messages only
   * @returns Paginated messages
   */
  async getUserMessages(
    userId: number,
    page: number = 1,
    limit: number = 10,
    unreadOnly: boolean = false
  ) {
    const skip = (page - 1) * limit

    // Get all group IDs the user is a member of
    const userGroups = await prisma.userGroupMapping.findMany({
      where: { userId },
      select: { groupId: true }
    })

    const groupIds = userGroups.map(ug => ug.groupId)

    // Build query conditions
    const whereConditions: any = {
      OR: [
        { recipientId: userId },
        { groupId: { in: groupIds } }
      ]
    }

    if (unreadOnly) {
      whereConditions.isRead = false
    }

    // Execute queries
    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: whereConditions,
        skip,
        take: limit,
        include: {
          sender: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          recipient: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          group: {
            select: {
              id: true,
              name: true,
              description: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.message.count({ where: whereConditions })
    ])

    return {
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Get messages sent by a user
   * 
   * @param userId - User ID
   * @param page - Page number
   * @param limit - Items per page
   * @returns Paginated sent messages
   */
  async getSentMessages(userId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { senderId: userId },
        skip,
        take: limit,
        include: {
          recipient: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          group: {
            select: {
              id: true,
              name: true,
              description: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.message.count({ where: { senderId: userId } })
    ])

    return {
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Get a specific message by ID
   * 
   * Verifies the user has permission to view the message (sender, recipient, or group member)
   * 
   * @param messageId - Message ID
   * @param userId - User requesting the message
   * @returns Message data
   * @throws AppError if message not found or user lacks permission
   */
  async getMessageById(messageId: number, userId: number) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        recipient: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        group: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    })

    if (!message) {
      throw new AppError('Message not found', 404)
    }

    // Check if user has permission to view the message
    let hasPermission = false

    // User is the sender
    if (message.senderId === userId) {
      hasPermission = true
    }

    // User is the direct recipient
    if (message.recipientId === userId) {
      hasPermission = true
    }

    // User is a member of the group
    if (message.groupId) {
      const isMember = await userGroupService.isMember(message.groupId, userId)
      if (isMember) {
        hasPermission = true
      }
    }

    if (!hasPermission) {
      throw new AppError('You do not have permission to view this message', 403)
    }

    return message
  }

  /**
   * Mark a message as read
   * 
   * Only the recipient or group members can mark a message as read
   * 
   * @param messageId - Message ID
   * @param userId - User marking the message as read
   * @throws AppError if message not found or user lacks permission
   */
  async markAsRead(messageId: number, userId: number) {
    const message = await prisma.message.findUnique({
      where: { id: messageId }
    })

    if (!message) {
      throw new AppError('Message not found', 404)
    }

    // Check permission
    let hasPermission = false

    if (message.recipientId === userId) {
      hasPermission = true
    }

    if (message.groupId) {
      const isMember = await userGroupService.isMember(message.groupId, userId)
      if (isMember) {
        hasPermission = true
      }
    }

    if (!hasPermission) {
      throw new AppError('You do not have permission to mark this message as read', 403)
    }

    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: { isRead: true }
    })

    return updatedMessage
  }

  /**
   * Delete a message
   * 
   * Only the sender can delete their own messages
   * 
   * @param messageId - Message ID
   * @param userId - User attempting to delete
   * @throws AppError if message not found or user lacks permission
   */
  async deleteMessage(messageId: number, userId: number) {
    const message = await prisma.message.findUnique({
      where: { id: messageId }
    })

    if (!message) {
      throw new AppError('Message not found', 404)
    }

    if (message.senderId !== userId) {
      throw new AppError('You can only delete your own messages', 403)
    }

    await prisma.message.delete({
      where: { id: messageId }
    })
  }

  /**
   * Get unread message count for a user
   * 
   * @param userId - User ID
   * @returns Count of unread messages
   */
  async getUnreadCount(userId: number): Promise<number> {
    // Get all group IDs the user is a member of
    const userGroups = await prisma.userGroupMapping.findMany({
      where: { userId },
      select: { groupId: true }
    })

    const groupIds = userGroups.map(ug => ug.groupId)

    // Count unread messages
    const count = await prisma.message.count({
      where: {
        isRead: false,
        OR: [
          { recipientId: userId },
          { groupId: { in: groupIds } }
        ]
      }
    })

    return count
  }

  /**
   * Get group messages
   * 
   * Returns all messages sent to a specific group
   * 
   * @param groupId - Group ID
   * @param userId - User requesting messages (must be group member)
   * @param page - Page number
   * @param limit - Items per page
   * @returns Paginated group messages
   * @throws AppError if user is not a group member
   */
  async getGroupMessages(
    groupId: number,
    userId: number,
    page: number = 1,
    limit: number = 10
  ) {
    // Verify user is a group member
    const isMember = await userGroupService.isMember(groupId, userId)
    if (!isMember) {
      throw new AppError('You must be a member of this group to view its messages', 403)
    }

    const skip = (page - 1) * limit

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { groupId },
        skip,
        take: limit,
        include: {
          sender: {
            select: {
              id: true,
              email: true,
              name: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.message.count({ where: { groupId } })
    ])

    return {
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }
}

export default new MessageService()
