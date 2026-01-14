import { describe, it, expect, beforeEach } from 'vitest'
import { prisma } from '../setup'

/**
 * Integration Tests for Message Service
 * 
 * These tests use a real database connection to test the full flow
 * of message operations including database interactions and business logic.
 * 
 * This demonstrates:
 * - Testing with real database
 * - Testing complex relationships
 * - Testing permission logic
 * - End-to-end service functionality
 */

describe('Message Service - Integration Tests', () => {
  let user1: any
  let user2: any
  let group: any

  beforeEach(async () => {
    // Create test users
    user1 = await prisma.user.create({
      data: {
        email: 'user1@example.com',
        name: 'User One',
        password: 'hashedPassword1'
      }
    })

    user2 = await prisma.user.create({
      data: {
        email: 'user2@example.com',
        name: 'User Two',
        password: 'hashedPassword2'
      }
    })

    // Create test group with user1 as member
    group = await prisma.userGroup.create({
      data: {
        name: 'Test Group',
        description: 'A test group',
        members: {
          create: {
            userId: user1.id
          }
        }
      }
    })
  })

  describe('Direct Messages', () => {
    it('should send direct message to another user', async () => {
      const message = await prisma.message.create({
        data: {
          subject: 'Hello',
          content: 'This is a test message',
          senderId: user1.id,
          recipientId: user2.id
        },
        include: {
          sender: true,
          recipient: true
        }
      })

      expect(message).toBeDefined()
      expect(message.subject).toBe('Hello')
      expect(message.sender.id).toBe(user1.id)
      expect(message.recipient?.id).toBe(user2.id)
      expect(message.groupId).toBeNull()
      expect(message.isRead).toBe(false)
    })

    it('should retrieve messages for recipient', async () => {
      // Send multiple messages to user2
      await prisma.message.createMany({
        data: [
          {
            subject: 'Message 1',
            content: 'Content 1',
            senderId: user1.id,
            recipientId: user2.id
          },
          {
            subject: 'Message 2',
            content: 'Content 2',
            senderId: user1.id,
            recipientId: user2.id
          }
        ]
      })

      const messages = await prisma.message.findMany({
        where: { recipientId: user2.id },
        include: { sender: true }
      })

      expect(messages).toHaveLength(2)
      expect(messages[0].sender.id).toBe(user1.id)
    })

    it('should mark message as read', async () => {
      const message = await prisma.message.create({
        data: {
          subject: 'Test',
          content: 'Content',
          senderId: user1.id,
          recipientId: user2.id
        }
      })

      expect(message.isRead).toBe(false)

      const updated = await prisma.message.update({
        where: { id: message.id },
        data: { isRead: true }
      })

      expect(updated.isRead).toBe(true)
    })
  })

  describe('Group Messages', () => {
    it('should send message to group', async () => {
      const message = await prisma.message.create({
        data: {
          subject: 'Group Announcement',
          content: 'Hello everyone!',
          senderId: user1.id,
          groupId: group.id
        },
        include: {
          sender: true,
          group: true
        }
      })

      expect(message).toBeDefined()
      expect(message.group?.id).toBe(group.id)
      expect(message.recipientId).toBeNull()
    })

    it('should retrieve group messages for member', async () => {
      // Create messages to the group
      await prisma.message.createMany({
        data: [
          {
            subject: 'Group Message 1',
            content: 'Content 1',
            senderId: user1.id,
            groupId: group.id
          },
          {
            subject: 'Group Message 2',
            content: 'Content 2',
            senderId: user1.id,
            groupId: group.id
          }
        ]
      })

      const messages = await prisma.message.findMany({
        where: { groupId: group.id },
        include: { sender: true }
      })

      expect(messages).toHaveLength(2)
    })

    it('should get all messages for user including group messages', async () => {
      // Direct message to user1
      await prisma.message.create({
        data: {
          subject: 'Direct',
          content: 'Direct message',
          senderId: user2.id,
          recipientId: user1.id
        }
      })

      // Group message (user1 is a member)
      await prisma.message.create({
        data: {
          subject: 'Group',
          content: 'Group message',
          senderId: user2.id,
          groupId: group.id
        }
      })

      // Get user1's group memberships
      const memberships = await prisma.userGroupMapping.findMany({
        where: { userId: user1.id },
        select: { groupId: true }
      })
      const groupIds = memberships.map(m => m.groupId)

      // Get all messages for user1
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { recipientId: user1.id },
            { groupId: { in: groupIds } }
          ]
        },
        orderBy: { createdAt: 'desc' }
      })

      expect(messages).toHaveLength(2)
    })
  })

  describe('Cascade Deletion', () => {
    it('should delete messages when user is deleted', async () => {
      // User1 sends message to user2
      const message = await prisma.message.create({
        data: {
          subject: 'Test',
          content: 'Content',
          senderId: user1.id,
          recipientId: user2.id
        }
      })

      expect(message).toBeDefined()

      // Delete user1 (sender)
      await prisma.user.delete({
        where: { id: user1.id }
      })

      // Message should be deleted due to cascade
      const deletedMessage = await prisma.message.findUnique({
        where: { id: message.id }
      })

      expect(deletedMessage).toBeNull()
    })

    it('should delete messages when group is deleted', async () => {
      const message = await prisma.message.create({
        data: {
          subject: 'Group Test',
          content: 'Content',
          senderId: user1.id,
          groupId: group.id
        }
      })

      expect(message).toBeDefined()

      // Delete group
      await prisma.userGroup.delete({
        where: { id: group.id }
      })

      // Message should be deleted due to cascade
      const deletedMessage = await prisma.message.findUnique({
        where: { id: message.id }
      })

      expect(deletedMessage).toBeNull()
    })
  })

  describe('Message Queries', () => {
    it('should count unread messages', async () => {
      // Create read and unread messages
      await prisma.message.createMany({
        data: [
          {
            subject: 'Read',
            content: 'Content',
            senderId: user1.id,
            recipientId: user2.id,
            isRead: true
          },
          {
            subject: 'Unread 1',
            content: 'Content',
            senderId: user1.id,
            recipientId: user2.id,
            isRead: false
          },
          {
            subject: 'Unread 2',
            content: 'Content',
            senderId: user1.id,
            recipientId: user2.id,
            isRead: false
          }
        ]
      })

      const unreadCount = await prisma.message.count({
        where: {
          recipientId: user2.id,
          isRead: false
        }
      })

      expect(unreadCount).toBe(2)
    })

    it('should filter messages by date', async () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)

      await prisma.message.create({
        data: {
          subject: 'Old',
          content: 'Content',
          senderId: user1.id,
          recipientId: user2.id,
          createdAt: yesterday
        }
      })

      await prisma.message.create({
        data: {
          subject: 'New',
          content: 'Content',
          senderId: user1.id,
          recipientId: user2.id
        }
      })

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const recentMessages = await prisma.message.findMany({
        where: {
          recipientId: user2.id,
          createdAt: { gte: today }
        }
      })

      expect(recentMessages).toHaveLength(1)
      expect(recentMessages[0].subject).toBe('New')
    })
  })
})
