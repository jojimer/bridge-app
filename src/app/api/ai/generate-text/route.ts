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
    if (credits.remaining < 10) { // Assume text generation costs 10 credits
      return NextResponse.json(
        { error: 'Insufficient AI credits. Please upgrade your subscription.' },
        { status: 400
