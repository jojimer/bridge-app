import { cookies } from 'next/headers'
import { jwtVerify, SignJWT } from 'jose'
import { nanoid } from 'nanoid'
import bcrypt from 'bcryptjs'
import prisma from './db'

export const SESSION_DURATION = 60 * 60 * 24 * 7 // 7 days

// Secret key for JWT signing
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback_secret_key_for_development'
)

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

// Verify password
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Create session token
export async function createSessionToken(userId: string): Promise<string> {
  const token = nanoid()
  
  // Store session in database
  await prisma.user.update({
    where: { id: userId },
    data: { 
      lastLoginAt: new Date()
    }
  })
  
  return token
}

// Sign JWT token
export async function signJWT(payload: any): Promise<string> {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + SESSION_DURATION

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(JWT_SECRET)
}

// Verify JWT token
export async function verifyJWT(token: string): Promise<any> {
  try {
    const verified = await jwtVerify(token, JWT_SECRET)
    return verified.payload
  } catch (error) {
    return null
  }
}

// Set session cookie
export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DURATION,
    path: '/',
  })
}

// Get session cookie
export async function getSessionCookie(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get('session')?.value
}

// Clear session cookie
export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
