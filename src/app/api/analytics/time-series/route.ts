import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { AnalyticsService } from '@/lib/analytics-service'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const metric = searchParams.get('metric') as 'views' | 'likes' | 'revenue' | 'content'
    const timeframe = searchParams.get('timeframe') as 'day' | 'week' | 'month' || 'week'
    const scope = searchParams.get('scope') || 'user' // 'user' or 'platform'

    // Validate parameters
    if (!['views', 'likes', 'revenue', 'content'].includes(metric)) {
      return NextResponse.json(
        { error: 'Invalid metric. Must be views, likes, revenue, or content' },
        { status: 400 }
      )
    }

    if (!['day', 'week', 'month'].includes(timeframe)) {
      return NextResponse.json(
        { error: 'Invalid timeframe. Must be day, week, or month' },
        { status: 400 }
      )
    }

    // Get time series data
    const result = await AnalyticsService.getAnalyticsTimeSeries(
      scope === 'user' ? user.id : null,
      metric as any,
      timeframe
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get analytics time series error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
