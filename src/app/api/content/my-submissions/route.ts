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

    // Only creator users can get their submissions
    if (user.role !== UserRole.CREATOR) {
      return NextResponse.json(
        { error: 'Only content creators can access their submissions' },
        { status: 403 }
      )
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit
    const contestWeek = searchParams.get('contestWeek') || null

    // Build where clause
    const whereClause: any = {
      creatorId: user.id
    }

    // Filter by contest week if specified
    if (contestWeek) {
      whereClause.contestWeek = contestWeek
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
        product: {
          select: {
            name: true
          }
        }
      }
    })

    // Get total count
    const total = await prisma.content.count({
      where: whereClause
    })

    return NextResponse.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, { status: 200 })
  } catch (error) {
    console.error('Get submissions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
