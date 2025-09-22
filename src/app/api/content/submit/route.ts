import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import prisma from '@/lib/db'
import { UserRole, ContentStatus } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only creator users can submit content
    if (user.role !== UserRole.CREATOR) {
      return NextResponse.json(
        { error: 'Only content creators can submit content' },
        { status: 403 }
      )
    }

    // Check if user has reached submission limit
    if (user.subscription && user.contentSubmissions.length >= user.subscription.maxSubmissions) {
      return NextResponse.json(
        { error: 'You have reached your submission limit. Upgrade your subscription to submit more content.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { title, description, contentUrl, contentType, productId } = body

    // Validate required fields
    if (!title || !description || !contentType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify product exists and is active
    let product = null
    if (productId) {
      product = await prisma.product.findUnique({
        where: { id: productId }
      })

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: 'Product not found or inactive' },
          { status: 404 }
        )
      }
    }

    // Create content submission
    const content = await prisma.content.create({
      data: {
        title,
        description,
        contentUrl,
        contentType,
        status: ContentStatus.SUBMITTED,
        creatorId: user.id,
        productId: product ? product.id : null
      }
    })

    return NextResponse.json({ content }, { status: 201 })
  } catch (error) {
    console.error('Submit content error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
