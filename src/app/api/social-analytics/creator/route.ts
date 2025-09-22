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

    // Get social media analytics for the current creator
    const result = await SocialMediaAnalyticsService.getCreatorSocialAnalytics(user.id)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get creator social analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
