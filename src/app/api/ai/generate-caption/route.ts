import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { AIContentService, AICreditsService } from '@/lib/ai-service'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productName, productDescription, platform, tone } = body

    // Validate required fields
    if (!productName || !productDescription || !platform) {
      return NextResponse.json(
        { error: 'Product name, description, and platform are required' },
        { status: 400 }
      )
    }

    // Check user's AI credits
    const credits = await AICreditsService.getUserCredits(user.id)
    if (credits.remaining < 5) { // Assume caption generation costs 5 credits
      return NextResponse.json(
        { error: 'Insufficient AI credits. Please upgrade your subscription.' },
        { status: 400 }
      )
    }

    // Use AI credits
    await AICreditsService.useCredits(user.id, 5)

    // Generate caption
    const result = await AIContentService.generateCaption(
      productName,
      productDescription,
      platform,
      tone
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('AI caption generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
