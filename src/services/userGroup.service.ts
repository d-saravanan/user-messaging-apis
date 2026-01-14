import prisma from '../config/database'
import { AppError } from '../middleware/errorHandler'

/**
 * User Group Service
 * 
 * This service handles all business logic related to user groups including
 * creating groups, managing members, and querying group information.
 */

export interface CreateUserGroupDto {
  name: string
  description?: string
}

export interface UpdateUserGroupDto {
  name?: string
  description?: string
}

export interface AddMemberDto {
  userId: number
}

export class UserGroupService {
  /**
   * Create a new user group
   * 
   * @param data - Group creation data
   * @returns Created group
   */
  async createGroup(data: CreateUserGroupDto) {
    const group = await prisma.userGroup.create({
      data: {
        name: data.name,
        description: data.description
      }
    })

    return group
  }

  /**
   * Get group by ID with optional member details
   * 
   * @param groupId - Group ID
   * @param includeMembers - Whether to include member details
   * @returns Group data
   * @throws AppError if group not found
   */
  async getGroupById(groupId: number, includeMembers: boolean = false) {
    const group = await prisma.userGroup.findUnique({
      where: { id: groupId },
      include: {
        members: includeMembers ? {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                isActive: true
              }
            }
          },
          orderBy: {
            joinedAt: 'desc'
          }
        } : false,
        _count: {
          select: {
            members: true,
            messages: true
          }
        }
      }
    })

    if (!group) {
      throw new AppError('Group not found', 404)
    }

    if (includeMembers && group.members) {
      return {
        ...group,
        members: group.members.map(m => ({
          ...m.user,
          joinedAt: m.joinedAt
        }))
      }
    }

    return group
  }

  /**
   * Get all groups with pagination
   * 
   * @param page - Page number
   * @param limit - Items per page
   * @returns Paginated groups
   */
  async getAllGroups(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [groups, total] = await Promise.all([
      prisma.userGroup.findMany({
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              members: true,
              messages: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.userGroup.count()
    ])

    return {
      groups,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Update group information
   * 
   * @param groupId - Group ID to update
   * @param data - Fields to update
   * @returns Updated group
   * @throws AppError if group not found
   */
  async updateGroup(groupId: number, data: UpdateUserGroupDto) {
    try {
      const group = await prisma.userGroup.update({
        where: { id: groupId },
        data
      })

      return group
    } catch (error) {
      throw new AppError('Group not found', 404)
    }
  }

  /**
   * Delete a group
   * This will cascade and remove all memberships and group messages
   * 
   * @param groupId - Group ID to delete
   * @throws AppError if group not found
   */
  async deleteGroup(groupId: number) {
    try {
      await prisma.userGroup.delete({
        where: { id: groupId }
      })
    } catch (error) {
      throw new AppError('Group not found', 404)
    }
  }

  /**
   * Add a user to a group
   * 
   * @param groupId - Group ID
   * @param userId - User ID to add
   * @throws AppError if group/user not found or user already in group
   */
  async addMember(groupId: number, userId: number) {
    // Verify group exists
    const group = await prisma.userGroup.findUnique({
      where: { id: groupId }
    })

    if (!group) {
      throw new AppError('Group not found', 404)
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      throw new AppError('User not found', 404)
    }

    // Check if user is already a member
    const existingMembership = await prisma.userGroupMapping.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId
        }
      }
    })

    if (existingMembership) {
      throw new AppError('User is already a member of this group', 400)
    }

    // Add user to group
    const membership = await prisma.userGroupMapping.create({
      data: {
        userId,
        groupId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            isActive: true
          }
        }
      }
    })

    return membership
  }

  /**
   * Remove a user from a group
   * 
   * @param groupId - Group ID
   * @param userId - User ID to remove
   * @throws AppError if membership not found
   */
  async removeMember(groupId: number, userId: number) {
    try {
      await prisma.userGroupMapping.delete({
        where: {
          userId_groupId: {
            userId,
            groupId
          }
        }
      })
    } catch (error) {
      throw new AppError('User is not a member of this group', 404)
    }
  }

  /**
   * Get all members of a group
   * 
   * @param groupId - Group ID
   * @returns List of members with join date
   * @throws AppError if group not found
   */
  async getGroupMembers(groupId: number) {
    const group = await prisma.userGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                isActive: true,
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

    if (!group) {
      throw new AppError('Group not found', 404)
    }

    return group.members.map(m => ({
      ...m.user,
      joinedAt: m.joinedAt
    }))
  }

  /**
   * Check if a user is a member of a group
   * 
   * @param groupId - Group ID
   * @param userId - User ID
   * @returns Boolean indicating membership
   */
  async isMember(groupId: number, userId: number): Promise<boolean> {
    const membership = await prisma.userGroupMapping.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId
        }
      }
    })

    return !!membership
  }
}

export default new UserGroupService()
