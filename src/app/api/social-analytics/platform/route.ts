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
    const platform = searchParams.get('platform')

    // Validate required parameter
    if (!platform) {
      return NextResponse.json(
        { error: 'Missing platform parameter' },
        { status: 400 }
      )
    }

    // Get platform performance
    const result = await SocialMediaAnalyticsService.getPlatformPerformance(platform)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get platform performance error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
