import { PrismaClient } from '@prisma/client'
import logger from '../utils/logger'

/**
 * Database configuration and Prisma Client initialization
 * 
 * This module exports a singleton Prisma Client instance used throughout the application.
 * The client is configured with logging and error handling appropriate for the environment.
 */

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

/**
 * Create Prisma Client with appropriate configuration based on environment
 */
const createPrismaClient = (): PrismaClient => {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'info', 'warn', 'error']
      : ['error'],
  })

  return client
}

/**
 * Singleton Prisma Client instance
 * In development, we store the client in global to prevent multiple instances
 * during hot reloading
 */
const prisma = global.prisma || createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma
}

/**
 * Graceful shutdown handler for database connections
 */
export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect()
    logger.info('Database connection closed')
  } catch (error) {
    logger.error('Error disconnecting from database:', error)
    throw error
  }
}

/**
 * Health check for database connection
 */
export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch (error) {
    logger.error('Database health check failed:', error)
    return false
  }
}

export default prisma
