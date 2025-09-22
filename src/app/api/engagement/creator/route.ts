import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { EngagementMetricsService } from '@/lib/engagement-metrics-service'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get creator engagement metrics (for the current user)
    const result = await EngagementMetricsService.getCreatorEngagementMetrics(user.id)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get creator engagement metrics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
