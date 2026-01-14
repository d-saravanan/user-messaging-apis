import winston from 'winston'

/**
 * Winston logger configuration
 * 
 * This logger provides structured logging with different levels (error, warn, info, debug)
 * and formats output appropriately for console and file logging.
 */

const logLevel = process.env.LOG_LEVEL || 'info'

/**
 * Custom log format for console output
 * Includes timestamp, log level, and message
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let metaString = ''
    if (Object.keys(meta).length > 0) {
      metaString = '\n' + JSON.stringify(meta, null, 2)
    }
    return `${timestamp} [${level}]: ${message}${metaString}`
  })
)

/**
 * JSON format for file output
 * Useful for log aggregation and analysis tools
 */
const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json()
)

/**
 * Logger transports
 * - Console: for development and debugging
 * - File: for production logging and auditing
 */
const transports: winston.transport[] = [
  new winston.transports.Console({
    format: consoleFormat
  })
]

// Add file transports in production
if (process.env.NODE_ENV === 'production') {
  transports.push(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: fileFormat
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: fileFormat
    })
  )
}

/**
 * Winston logger instance
 */
const logger = winston.createLogger({
  level: logLevel,
  transports,
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' })
  ],
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' })
  ]
})

export default logger
