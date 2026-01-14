import express, { Application } from 'express'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import logger from './utils/logger'

import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import userGroupRoutes from './routes/userGroup.routes'
import messageRoutes from './routes/message.routes'

/**
 * Express Application Configuration
 * 
 * This file sets up the Express application with all necessary middleware,
 * routes, and error handlers. It configures security, logging, rate limiting,
 * and other essential features for a production-ready API.
 */

const app: Application = express()

/**
 * Security Middleware
 * helmet: Sets various HTTP headers for security
 */
app.use(helmet())

/**
 * CORS Configuration
 * Allow cross-origin requests from specified origins
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}))

/**
 * Body Parsing Middleware
 * Parse JSON and URL-encoded request bodies
 */
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * Compression Middleware
 * Compress response bodies for better performance
 */
app.use(compression())

/**
 * HTTP Request Logging
 * Use morgan for development logging, winston for production
 */
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message: string) => logger.info(message.trim())
    }
  }))
}

/**
 * Rate Limiting
 * Prevent abuse by limiting requests per IP address
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false
})

app.use('/api/', limiter)

/**
 * Health Check Endpoint
 * Used for monitoring and load balancer health checks
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

/**
 * API Routes
 * All routes are prefixed with /api
 */
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/groups', userGroupRoutes)
app.use('/api/messages', messageRoutes)

/**
 * Root Endpoint
 * Provides API information
 */
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Express Prisma Messaging API',
    version: '1.0.0',
    description: 'RESTful API for user messaging with groups',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      groups: '/api/groups',
      messages: '/api/messages'
    },
    documentation: 'See README.md for API documentation'
  })
})

/**
 * Error Handling Middleware
 * Must be defined after all routes
 */
app.use(notFoundHandler)
app.use(errorHandler)

export default app
