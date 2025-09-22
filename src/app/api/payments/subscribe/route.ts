import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { processSubscriptionPayment } from '@/lib/payment-service'
import prisma from '@/lib/db'
import { SubscriptionTier } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { tier, billingPeriod } = body

    // Validate required fields
    if (!tier || !Object.values(SubscriptionTier).includes(tier as SubscriptionTier)) {
      return NextResponse.json(
        { error: 'Invalid subscription tier' },
        { status: 400 }
      )
    }

    if (billingPeriod && !['monthly', 'annual'].includes(billingPeriod)) {
      return NextResponse.json(
        { error: 'Invalid billing period. Must be monthly or annual' },
        { status: 400 }
      )
    }

    // Process subscription payment
    const result = await processSubscriptionPayment(
      user.id, 
      tier as SubscriptionTier, 
      billingPeriod as 'monthly' | 'annual' || 'monthly'
    )

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Subscription payment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
