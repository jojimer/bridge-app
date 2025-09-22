import { NextRequest, NextResponse } from 'next/server'
import { hashPassword } from '@/lib/auth'
import prisma from '@/lib/db'
import { UserRole, SubscriptionTier } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    console.log('=== Signup API Called ===')
    
    // Parse request body
    const body = await request.json()
    console.log('Body parsed:', body)
    
    const { email, username, password, role } = body

    // Validate required fields
    if (!email || !username || !password || !role) {
      console.log('Validation failed: missing fields')
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    console.log('All fields present, proceeding...')

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }]
      }
    })

    if (existingUser) {
      console.log('User already exists:', existingUser)
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 409 }
      )
    }

    // Hash password
    console.log('Hashing password...')
    const hashedPassword = await hashPassword(password)
    console.log('Password hashed successfully')

    // Create user first
    console.log('Creating user...')
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash: hashedPassword,
        role: role as UserRole
      },
      select: {
        id: true,
        email: true,
        username: true,
        role: true
      }
    })

    console.log('User created:', user)

    // Create subscription for the user
    console.log('Creating subscription...')
    const subscription = await prisma.subscription.create({
      data: {
        userId: user.id,
        tier: SubscriptionTier.FREE,
        aiCredits: role === UserRole.BUSINESS ? 20 : 5,
        maxProducts: role === UserRole.BUSINESS ? 2 : 0,
        maxSubmissions: role === UserRole.CREATOR ? 3 : 0,
        commissionRate: role === UserRole.CREATOR ? 5.0 : 0.0
      }
    })

    console.log('Subscription created:', subscription)

    return NextResponse.json({ user }, { status: 201 })
  } catch (error: any) {
    console.error('=== SIGNUP ERROR ===')
    console.error('Error type:', typeof error)
    console.error('Error message:', error.message)
    console.error('Error stack:', error.stack)
    console.error('Error code:', error.code)
    
    if (error.code) {
      console.error('Prisma error code:', error.code)
    }
    
    // Handle specific Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    )
  }
}
