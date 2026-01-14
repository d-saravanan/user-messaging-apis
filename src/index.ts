import { config } from './config/env'
import app from './app'
import logger from './utils/logger'
import { disconnectDatabase, checkDatabaseConnection } from './config/database'

/**
 * Server Entry Point
 * 
 * This file starts the Express server and handles graceful shutdown.
 * It performs database connectivity checks before starting the server.
 */

const PORT = config.port

/**
 * Start the Express server
 */
async function startServer() {
  try {
    // Check database connection before starting server
    logger.info('Checking database connection...')
    const isDbConnected = await checkDatabaseConnection()

    if (!isDbConnected) {
      throw new Error('Failed to connect to database')
    }

    logger.info('Database connection established')

    // Start listening for requests
    const server = app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`)
      logger.info(`Environment: ${config.nodeEnv}`)
      logger.info(`API endpoints available at http://localhost:${PORT}/api`)
    })

    /**
     * Graceful shutdown handler
     * Closes database connections and server when receiving termination signals
     */
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, closing server gracefully...`)

      server.close(async () => {
        logger.info('HTTP server closed')

        try {
          await disconnectDatabase()
          logger.info('Graceful shutdown completed')
          process.exit(0)
        } catch (error) {
          logger.error('Error during shutdown:', error)
          process.exit(1)
        }
      })

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout')
        process.exit(1)
      }, 10000)
    }

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
    process.on('SIGINT', () => gracefulShutdown('SIGINT'))

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error)
      gracefulShutdown('UNCAUGHT_EXCEPTION')
    })

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason)
      gracefulShutdown('UNHANDLED_REJECTION')
    })

  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Start the server
startServer()
