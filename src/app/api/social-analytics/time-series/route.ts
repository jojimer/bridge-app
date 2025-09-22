import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { SocialMediaAnalyticsService } from '@/lib/social-media-analytics-service'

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
    const contentId = searchParams.get('contentId')
    const platform = searchParams.get('platform')
    const metric = searchParams.get('metric') as 'views' | 'likes' | 'engagement' | 'reach'
    const days = parseInt(searchParams.get('days') || '30')

    // Validate required parameter
    if (!metric || !['views', 'likes', 'engagement', 'reach'].includes(metric)) {
      return NextResponse.json(
        { error: 'Missing or invalid metric parameter. Must be views, likes, engagement, or reach' },
        { status: 400 }
      )
    }

    // Get time series data
    const result = await SocialMediaAnalyticsService.getSocialAnalyticsTimeSeries(
      contentId || null,
      platform || null,
      metric as any,
      days
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get social analytics time series error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
