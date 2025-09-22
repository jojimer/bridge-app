import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { NotificationService } from '@/lib/notification-service'
import prisma from '@/lib/db'
import { UserRole, ContentStatus } from '@prisma/client'

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only admin users can update content status
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Only admin users can update content status' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { contentId, status, feedback } = body

    // Validate required fields
    if (!contentId || !status) {
      return NextResponse.json(
        { error: 'Missing required fields: contentId and status' },
        { status: 400 }
      )
    }

    // Validate status
    if (!Object.values(ContentStatus).includes(status as ContentStatus)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      )
    }

    // Update content status
    const updatedContent = await prisma.content.update({
      where: {
        id: contentId
      },
      data: {
        status: status as ContentStatus,
        feedback: feedback || null
      }
    })

    // Create notification for content creator
    if (status === ContentStatus.APPROVED) {
      await NotificationService.createContentApprovedNotification(
        updatedContent.creatorId,
        updatedContent.id,
        updatedContent.title
      ).catch(error => {
        console.error('Failed to create approval notification:', error)
      })
    }

    if (feedback) {
      await NotificationService.createFeedbackReceivedNotification(
        updatedContent.creatorId,
        updatedContent.id,
        updatedContent.title
      ).catch(error => {
        console.error('Failed to create feedback notification:', error)
      })
    }

    return NextResponse.json({ content: updatedContent }, { status: 200 })
  } catch (error: any) {
    console.error('Update content status error:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Content not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
