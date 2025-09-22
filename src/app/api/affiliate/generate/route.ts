import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { generateAffiliateLink } from '@/lib/affiliate-service'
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

    // Only admin users can generate affiliate links
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Only admin users can generate affiliate links' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { contentId, platform } = body

    // Validate required fields
    if (!contentId || !platform) {
      return NextResponse.json(
        { error: 'Missing required fields: contentId and platform' },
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
        { error: 'Only approved content can have affiliate links generated' },
        { status: 400 }
      )
    }

    // Generate affiliate link
    const result = await generateAffiliateLink(contentId, platform)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Generate affiliate link error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
