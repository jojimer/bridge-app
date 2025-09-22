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

    // Only creator users can get contest info
    if (user.role !== UserRole.CREATOR) {
      return NextResponse.json(
        { error: 'Only content creators can access contest information' },
        { status: 403 }
      )
    }

    // Get the current week identifier (e.g., "2025-W38")
    const currentDate = new Date()
    const year = currentDate.getFullYear()
    const startOfYear = new Date(year, 0, 1)
    const days = Math.floor((currentDate.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    const contestWeek = `${year}-W${weekNumber}`

    // Get contest statistics for the current user
    const userContestStats = await prisma.content.count({
      where: {
        creatorId: user.id,
        contestWeek: contestWeek
      }
    })

    // Get overall contest statistics
    const totalContestSubmissions = await prisma.content.count({
      where: {
        contestWeek: contestWeek
      }
    })

    // Get winners from previous weeks
    const previousWinners = await prisma.content.findMany({
      where: {
        isWinner: true,
        contestWeek: {
          not: contestWeek
        }
      },
      include: {
        creator: {
          select: {
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    })

    return NextResponse.json({
      currentWeek: contestWeek,
      userSubmissions: userContestStats,
      totalSubmissions: totalContestSubmissions,
      maxSubmissions: user.subscription?.maxSubmissions || 3,
      previousWinners: previousWinners.map(winner => ({
        id: winner.id,
        creator: winner.creator.username,
        title: winner.title,
        contentType: winner.contentType
      }))
    }, { status: 200 })
  } catch (error) {
    console.error('Get contest info error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
