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
    const { prompt, model, provider } = body

    // Validate required fields
    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    // Check user's AI credits
    const credits = await AICreditsService.getUserCredits(user.id)
    if (credits.remaining < 20) { // Assume image generation costs 20 credits
      return NextResponse.json(
        { error: 'Insufficient AI credits. Please upgrade your subscription.' },
        { status: 400 }
      )
    }

    // Use AI credits
    await AICreditsService.useCredits(user.id, 20)

    // Generate image content
    const result = await AIContentService.generateImage(
      prompt,
      model,
      provider
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('AI image generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
