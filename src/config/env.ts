import dotenv from 'dotenv'

dotenv.config()

/**
 * Environment configuration
 * 
 * This module loads and validates environment variables from .env file
 * and provides a typed configuration object for use throughout the application.
 */

interface Config {
  nodeEnv: string
  port: number
  databaseUrl: string
  jwtSecret: string
  jwtExpiresIn: string
  logLevel: string
}

/**
 * Validate required environment variables
 * Throws an error if any required variable is missing
 */
const validateEnv = (): void => {
  const required = ['DATABASE_URL', 'JWT_SECRET']
  const missing = required.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

validateEnv()

/**
 * Application configuration object
 * Provides typed access to environment variables with sensible defaults
 */
export const config: Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  databaseUrl: process.env.DATABASE_URL!,
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  logLevel: process.env.LOG_LEVEL || 'info'
}
