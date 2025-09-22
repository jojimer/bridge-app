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
    const { productName, productDescription, count } = body

    // Validate required fields
    if (!productName || !productDescription) {
      return NextResponse.json(
        { error: 'Product name and description are required' },
        { status: 400 }
      )
    }

    // Check user's AI credits
    const credits = await AICreditsService.getUserCredits(user.id)
    if (credits.remaining < 15) { // Assume content ideas generation costs 15 credits
      return NextResponse.json(
        { error: 'Insufficient AI credits. Please upgrade your subscription.' },
        { status: 400 }
      )
    }

    // Use AI credits
    await AICreditsService.useCredits(user.id, 15)

    // Generate content ideas
    const result = await AIContentService.generateContentIdeas(
      productName,
      productDescription,
      count
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('AI content ideas generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
