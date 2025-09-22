import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { getPlatformRevenueSummary } from '@/lib/payment-service'
import { UserRole } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only admin users can access revenue summary
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Get platform revenue summary
    const result = await getPlatformRevenueSummary()

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get platform revenue summary error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
