import { beforeAll, afterAll, beforeEach } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'

/**
 * Test Setup Configuration
 * 
 * This file configures the test environment including:
 * - Database setup and teardown
 * - Test data cleanup between tests
 * - Global test utilities
 */

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
    }
  }
})

/**
 * Run before all tests
 * Sets up the test database schema
 */
beforeAll(async () => {
  try {
    // Push schema to test database (faster than migrations for testing)
    execSync('npx prisma db push --skip-generate', {
      env: {
        ...process.env,
        DATABASE_URL: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
      },
      stdio: 'inherit'
    })
    
    console.log('Test database schema initialized')
  } catch (error) {
    console.error('Failed to initialize test database:', error)
    throw error
  }
})

/**
 * Run before each test
 * Cleans all data from the database to ensure test isolation
 */
beforeEach(async () => {
  try {
    // Delete all records in reverse order of dependencies
    // to avoid foreign key constraint violations
    await prisma.message.deleteMany()
    await prisma.userGroupMapping.deleteMany()
    await prisma.userGroup.deleteMany()
    await prisma.user.deleteMany()
  } catch (error) {
    console.error('Failed to clean database:', error)
    throw error
  }
})

/**
 * Run after all tests
 * Disconnects from the database
 */
afterAll(async () => {
  await prisma.$disconnect()
})

/**
 * Export prisma client for use in tests
 */
export { prisma }
