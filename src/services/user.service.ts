import prisma from '../config/database'
import bcrypt from 'bcrypt'
import { AppError } from '../middleware/errorHandler'
import { generateToken } from '../utils/jwt'

/**
 * User Service
 * 
 * This service handles all business logic related to users including
 * authentication, registration, and user management operations.
 */

export interface CreateUserDto {
  email: string
  password: string
  name: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface UpdateUserDto {
  name?: string
  email?: string
  isActive?: boolean
}

/**
 * Hash a plain text password using bcrypt
 * Salt rounds = 10 provides good balance between security and performance
 */
const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 10)
}

/**
 * Compare a plain text password with a hashed password
 */
const comparePassword = async (
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return await bcrypt.compare(plainPassword, hashedPassword)
}

export class UserService {
  /**
   * Register a new user
   * 
   * Validates that the email is unique, hashes the password,
   * and creates a new user record in the database.
   * 
   * @param data - User registration data
   * @returns Created user (without password) and JWT token
   * @throws AppError if email already exists
   */
  async register(data: CreateUserDto) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    })

    if (existingUser) {
      throw new AppError('Email already registered', 400)
    }

    const hashedPassword = await hashPassword(data.password)

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    const token = generateToken({
      userId: user.id,
      email: user.email
    })

    return { user, token }
  }

  /**
   * Authenticate a user with email and password
   * 
   * @param data - Login credentials
   * @returns User data and JWT token
   * @throws AppError if credentials are invalid or user is inactive
   */
  async login(data: LoginDto) {
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    })

    if (!user) {
      throw new AppError('Invalid credentials', 401)
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403)
    }

    const isPasswordValid = await comparePassword(data.password, user.password)

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401)
    }

    const token = generateToken({
      userId: user.id,
      email: user.email
    })

    const { password: _, ...userWithoutPassword } = user

    return { user: userWithoutPassword, token }
  }

  /**
   * Get user by ID
   * 
   * @param userId - User ID
   * @returns User data without password
   * @throws AppError if user not found
   */
  async getUserById(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!user) {
      throw new AppError('User not found', 404)
    }

    return user
  }

  /**
   * Get all users with pagination
   * 
   * @param page - Page number (starts at 1)
   * @param limit - Number of items per page
   * @returns Paginated list of users
   */
  async getAllUsers(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.user.count()
    ])

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Update user information
   * 
   * @param userId - User ID to update
   * @param data - Fields to update
   * @returns Updated user data
   * @throws AppError if user not found or email already taken
   */
  async updateUser(userId: number, data: UpdateUserDto) {
    if (data.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email: data.email,
          NOT: { id: userId }
        }
      })

      if (existingUser) {
        throw new AppError('Email already in use', 400)
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    return user
  }

  /**
   * Delete a user
   * This performs a hard delete and will cascade to related records
   * 
   * @param userId - User ID to delete
   * @throws AppError if user not found
   */
  async deleteUser(userId: number) {
    try {
      await prisma.user.delete({
        where: { id: userId }
      })
    } catch (error) {
      throw new AppError('User not found', 404)
    }
  }

  /**
   * Get user's groups
   * 
   * @param userId - User ID
   * @returns List of groups the user belongs to
   */
  async getUserGroups(userId: number) {
    const userWithGroups = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        userGroups: {
          include: {
            group: {
              select: {
                id: true,
                name: true,
                description: true,
                createdAt: true
              }
            }
          },
          orderBy: {
            joinedAt: 'desc'
          }
        }
      }
    })

    if (!userWithGroups) {
      throw new AppError('User not found', 404)
    }

    return userWithGroups.userGroups.map(ug => ({
      ...ug.group,
      joinedAt: ug.joinedAt
    }))
  }
}

export default new UserService()
