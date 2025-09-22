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

    // Only admin users can access this
    // For now, we'll allow BUSINESS users to access admin functions
    if (user.role !== UserRole.BUSINESS) {
      return NextResponse.json(
        { error: 'Only admin users can access this resource' },
        { status: 403 }
      )
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit
    const status = searchParams.get('status') || null
    const contestWeek = searchParams.get('contestWeek') || null

    // Get current contest week if not specified
    const currentDate = new Date()
    const year = currentDate.getFullYear()
    const startOfYear = new Date(year, 0, 1)
    const days = Math.floor((currentDate.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    const currentContestWeek = `${year}-W${weekNumber}`

    const weekToUse = contestWeek || currentContestWeek

    // Build where clause
    const whereClause: any = {
      contestWeek: weekToUse
    }

    // Filter by status if specified
    if (status) {
      whereClause.status = status
    }

    // Get submissions
    const submissions = await prisma.content.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        creator: {
          select: {
            username: true,
            creatorProfile: {
              select: {
                skillLevel: true
              }
            }
          }
        },
        product: {
          select: {
            name: true,
            business: {
              select: {
                username: true
              }
            }
          }
        }
      }
    })

    // Get total count
    const total = await prisma.content.count({
      where: whereClause
    })

    return NextResponse.json({
      submissions: submissions.map(sub => ({
        id: sub.id,
        title: sub.title,
        description: sub.description,
        contentUrl: sub.contentUrl,
        contentType: sub.contentType,
        status: sub.status,
        isWinner: sub.isWinner,
        createdAt: sub.createdAt,
        creator: {
          username: sub.creator.username,
          skillLevel: sub.creator.creatorProfile?.skillLevel || 'Beginner'
        },
        product: sub.product ? {
          name: sub.product.name,
          business: sub.product.business.username
        } : null
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      currentContestWeek: weekToUse
    }, { status: 200 })
  } catch (error) {
    console.error('Get contest submissions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
