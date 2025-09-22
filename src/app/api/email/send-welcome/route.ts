import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { EmailMarketingService } from '@/lib/email-service'
import { UserRole } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only admin users can send welcome emails manually
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Access denied. Admin access required.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { userId } = body

    // Validate required parameter
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      )
    }

    // Send welcome email
    const result = await EmailMarketingService.sendWelcomeEmail(userId)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Send welcome email error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
