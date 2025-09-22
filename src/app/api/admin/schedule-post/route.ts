import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { scheduleContent } from '@/lib/social-media-service'
import prisma from '@/lib/db'
import { UserRole } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only admin users can schedule posts
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Only admin users can schedule posts' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { contentId, platform, scheduledTime } = body

    // Validate required fields
    if (!contentId || !platform || !scheduledTime) {
      return NextResponse.json(
        { error: 'Missing required fields: contentId, platform, and scheduledTime' },
        { status: 400 }
      )
    }

    // Validate that scheduled time is in the future
    const scheduledDateTime = new Date(scheduledTime)
    if (scheduledDateTime <= new Date()) {
      return NextResponse.json(
        { error: 'Scheduled time must be in the future' },
        { status: 400 }
      )
    }

    // Verify content exists and is approved
    const content = await prisma.content.findUnique({
      where: { id: contentId }
    })

    if (!content) {
      return NextResponse.json(
        { error: 'Content not found' },
        { status: 404 }
      )
    }

    if (content.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Only approved content can be scheduled for posting' },
        { status: 400 }
      )
    }

    // Schedule the content
    const result = await scheduleContent(contentId, platform, scheduledDateTime)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Schedule post error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
