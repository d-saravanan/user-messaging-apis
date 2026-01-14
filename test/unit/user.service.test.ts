import { describe, it, expect, beforeEach, vi } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { mockDeep, mockReset, DeepMockProxy } from 'vitest-mock-extended'
import { UserService } from '../../src/services/user.service'

/**
 * Unit Tests for User Service
 * 
 * These tests use mocked Prisma Client to test the UserService logic
 * without requiring a real database connection.
 * 
 * This demonstrates:
 * - Mocking database operations
 * - Testing service layer in isolation
 * - Verifying business logic without integration
 */

// Mock Prisma Client
vi.mock('../../src/config/database', () => ({
  default: mockDeep<PrismaClient>()
}))

describe('UserService - Unit Tests', () => {
  let userService: UserService
  let prismaMock: DeepMockProxy<PrismaClient>

  beforeEach(async () => {
    // Get mocked prisma instance
    const { default: prisma } = await import('../../src/config/database')
    prismaMock = prisma as unknown as DeepMockProxy<PrismaClient>
    
    // Reset all mocks before each test
    mockReset(prismaMock)
    
    // Create fresh service instance
    userService = new UserService()
  })

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashedPassword',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      // Mock findUnique to return null (user doesn't exist)
      prismaMock.user.findUnique.mockResolvedValue(null)

      // Mock create to return new user
      prismaMock.user.create.mockResolvedValue(mockUser)

      const result = await userService.register({
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123'
      })

      expect(result).toHaveProperty('user')
      expect(result).toHaveProperty('token')
      expect(result.user.email).toBe('test@example.com')
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' }
      })
      expect(prismaMock.user.create).toHaveBeenCalled()
    })

    it('should throw error if email already exists', async () => {
      const existingUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Existing User',
        password: 'hashedPassword',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      // Mock findUnique to return existing user
      prismaMock.user.findUnique.mockResolvedValue(existingUser)

      await expect(
        userService.register({
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123'
        })
      ).rejects.toThrow('Email already registered')

      expect(prismaMock.user.create).not.toHaveBeenCalled()
    })
  })

  describe('getUserById', () => {
    it('should return user when found', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.user.findUnique.mockResolvedValue(mockUser as any)

      const result = await userService.getUserById(1)

      expect(result).toEqual(mockUser)
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        select: expect.any(Object)
      })
    })

    it('should throw error when user not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null)

      await expect(userService.getUserById(999)).rejects.toThrow('User not found')
    })
  })

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const mockUser = {
        id: 1,
        email: 'updated@example.com',
        name: 'Updated Name',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.user.findFirst.mockResolvedValue(null)
      prismaMock.user.update.mockResolvedValue(mockUser as any)

      const result = await userService.updateUser(1, {
        name: 'Updated Name',
        email: 'updated@example.com'
      })

      expect(result.name).toBe('Updated Name')
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: expect.objectContaining({
          name: 'Updated Name',
          email: 'updated@example.com'
        }),
        select: expect.any(Object)
      })
    })

    it('should throw error if new email already in use', async () => {
      const existingUser = {
        id: 2,
        email: 'existing@example.com',
        name: 'Existing',
        password: 'hash',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      prismaMock.user.findFirst.mockResolvedValue(existingUser)

      await expect(
        userService.updateUser(1, {
          email: 'existing@example.com'
        })
      ).rejects.toThrow('Email already in use')
    })
  })

  describe('getAllUsers', () => {
    it('should return paginated users', async () => {
      const mockUsers = [
        {
          id: 1,
          email: 'user1@example.com',
          name: 'User 1',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 2,
          email: 'user2@example.com',
          name: 'User 2',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]

      prismaMock.user.findMany.mockResolvedValue(mockUsers as any)
      prismaMock.user.count.mockResolvedValue(2)

      const result = await userService.getAllUsers(1, 10)

      expect(result.users).toHaveLength(2)
      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      })
    })
  })
})
