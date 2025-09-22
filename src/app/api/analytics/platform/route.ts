import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { AnalyticsService } from '@/lib/analytics-service'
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

    // Only admin users can access platform analytics
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Access denied. Admin access required.' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get('timeframe') as 'day' | 'week' | 'month' || 'week'

    // Validate timeframe
    if (!['day', 'week', 'month'].includes(timeframe)) {
      return NextResponse.json(
        { error: 'Invalid timeframe. Must be day, week, or month' },
        { status: 400 }
      )
    }

    // Get platform analytics
    const result = await AnalyticsService.getPlatformAnalytics(timeframe)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get platform analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
