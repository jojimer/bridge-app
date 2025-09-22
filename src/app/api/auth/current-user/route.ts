import { NextRequest, NextResponse } from 'next/server'
import { verifyJWT } from '@/lib/auth'
import prisma from '@/lib/db'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    // Get session cookie
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('session')?.value

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'No session found' },
        { status: 401 }
      )
    }

    // Verify JWT token
    const payload = await verifyJWT(sessionToken)
    
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid session' },
        { status: 401 }
      )
    }

    // Get user ID from token
    const userId = payload.userId

    if (!userId) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        products: {
          include: {
            contents: true
          }
        },
        subscription: true,
        businessProfile: true,
        creatorProfile: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Remove password hash from response
    const { passwordHash, ...userWithoutPassword } = user

    return NextResponse.json({ 
      user: userWithoutPassword
    }, { status: 200 })
  } catch (error) {
    console.error('Error fetching current user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
