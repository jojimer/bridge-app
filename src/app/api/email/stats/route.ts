import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { EmailMarketingService } from '@/lib/email-service'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Get email statistics for the current user
    const result = await EmailMarketingService.getEmailStats(user.id)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Get email stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
