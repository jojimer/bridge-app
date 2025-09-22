import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { NotificationService } from '@/lib/notification-service'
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

    // Only admin users can select winners
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Only admin users can select contest winners' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { winnerIds, contestWeek } = body

    // Validate required fields
    if (!winnerIds || !Array.isArray(winnerIds) || winnerIds.length === 0) {
      return NextResponse.json(
        { error: 'Missing or invalid winnerIds array' },
        { status: 400 }
      )
    }

    if (!contestWeek) {
      return NextResponse.json(
        { error: 'Missing contestWeek' },
        { status: 400 }
      )
    }

    // First, reset all winners for this contest week
    await prisma.content.updateMany({
      where: {
        contestWeek: contestWeek
      },
      data: {
        isWinner: false
      }
    })

    // Then set the new winners
    await prisma.content.updateMany({
      where: {
        id: {
          in: winnerIds
        },
        contestWeek: contestWeek
      },
      data: {
        isWinner: true
      }
    })

    // Create notifications for winners
    for (const winnerId of winnerIds) {
      const winnerContent = await prisma.content.findUnique({
        where: { id: winnerId },
        include: { creator: true }
      })
      
      if (winnerContent) {
        await NotificationService.createContentWinnerNotification(
          winnerContent.creatorId,
          winnerContent.id,
          winnerContent.title
        ).catch(error => {
          console.error(`Failed to create winner notification for ${winnerId}:`, error)
        })
      }
    }

    // Get the winning content details
    const winners = await prisma.content.findMany({
      where: {
        id: {
          in: winnerIds
        }
      },
      include: {
        creator: {
          select: {
            username: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({ 
      message: `${winners.length} winners selected for ${contestWeek}`,
      winners: winners.map(w => ({
        id: w.id,
        title: w.title,
        creator: w.creator.username,
        creatorEmail: w.creator.email
      }))
    }, { status: 200 })
  } catch (error) {
    console.error('Select winners error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
