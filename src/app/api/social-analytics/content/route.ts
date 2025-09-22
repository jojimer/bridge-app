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

    // Validate required parameter
    if (!contentId) {
      return NextResponse.json(
        { error: 'Missing contentId parameter' },
        { status: 400 }
      )
    }

    // Get social media analytics for content
    const result = await SocialMediaAnalyticsService.getContentSocialAnalytics(contentId)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get content social analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
