import jwt from 'jsonwebtoken'
import { config } from '../config/env'

/**
 * JWT utilities for token generation and verification
 * 
 * This module provides functions to create and verify JWT tokens used for authentication.
 * Tokens are signed with a secret key and contain user information in the payload.
 */

export interface JWTPayload {
  userId: number
  email: string
}

/**
 * Generate a JWT token for a user
 * 
 * @param payload - User information to encode in the token
 * @returns Signed JWT token string
 * 
 * @example
 * const token = generateToken({ userId: 1, email: 'user@example.com' })
 */
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(
    payload,
    config.jwtSecret,
    {
      expiresIn: config.jwtExpiresIn,
      issuer: 'messaging-app',
      audience: 'messaging-app-users'
    }
  )
}

/**
 * Verify and decode a JWT token
 * 
 * @param token - JWT token string to verify
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 * 
 * @example
 * try {
 *   const payload = verifyToken(token)
 *   console.log(payload.userId)
 * } catch (error) {
 *   console.error('Invalid token')
 * }
 */
export const verifyToken = (token: string): JWTPayload => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret, {
      issuer: 'messaging-app',
      audience: 'messaging-app-users'
    }) as JWTPayload

    return decoded
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token has expired')
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token')
    }
    throw error
  }
}

/**
 * Decode token without verification (useful for debugging)
 * 
 * @param token - JWT token string
 * @returns Decoded token payload or null if invalid
 */
export const decodeToken = (token: string): JWTPayload | null => {
  try {
    return jwt.decode(token) as JWTPayload
  } catch {
    return null
  }
}
