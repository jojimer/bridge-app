// Handle CORS preflight requests
export async function OPTIONS(request: NextRequest) {
  const response = new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
  return response;
}

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import prisma from '@/lib/db'
import { UserRole } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    console.log('Product creation request received')
    
    const user = await getCurrentUser()
    
    console.log('Current user:', user ? user.id : 'No user')
    
    if (!user) {
      console.log('No user found, returning 401')
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Only business users can create products
    if (user.role !== UserRole.BUSINESS) {
      console.log('User is not a business user, returning 403')
      return NextResponse.json(
        { error: 'Only business users can create products' },
        { status: 403 }
      )
    }

    // Check if user has reached product limit
    console.log('User product count:', user.products.length)
    console.log('User subscription max products:', user.subscription?.maxProducts)
    if (user.subscription && user.products.length >= user.subscription.maxProducts) {
      console.log('User has reached product limit')
      return NextResponse.json(
        { error: 'You have reached your product limit. Upgrade your subscription to add more products.' },
        { status: 403 }
      )
    }

    console.log('Parsing request body...')
    const body = await request.json()
    console.log('Request body:', body)
    const { name, description, price, imageUrl, category } = body

    // Validate required fields
    console.log('Validating required fields...')
    if (!name || !description || price === undefined) {
      console.log('Missing required fields:', { name, description, price })
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    console.log('Creating product in database...')
    // Create product
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        imageUrl,
        category,
        businessId: user.id
      }
    })

    console.log('Product created successfully:', product.id)
    const response = NextResponse.json({ product }, { status: 201 })
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
