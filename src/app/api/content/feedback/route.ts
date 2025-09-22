import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import prisma from '@/lib/db'
import { UserRole } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only creator users can get feedback
    if (user.role !== UserRole.CREATOR) {
      return NextResponse.json(
        { error: 'Only content creators can access feedback' },
        { status: 403 }
      )
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const contentId = searchParams.get('contentId')

    if (!contentId) {
      return NextResponse.json(
        { error: 'Missing contentId parameter' },
        { status: 400 }
      )
    }

    // Get feedback for specific content
    const content = await prisma.content.findUnique({
      where: {
        id: contentId,
        creatorId: user.id
      },
      select: {
        id: true,
        title: true,
        feedback: true,
        status: true,
        createdAt: true
      }
    })

    if (!content) {
      return NextResponse.json(
        { error: 'Content not found or access denied' },
        { status: 404 }
      )
    }

    return NextResponse.json({ content }, { status: 200 })
  } catch (error) {
    console.error('Get feedback error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
