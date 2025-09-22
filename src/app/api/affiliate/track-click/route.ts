import { NextRequest, NextResponse } from 'next/server'
import { trackAffiliateClick } from '@/lib/affiliate-service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    // Validate required parameter
    if (!code) {
      return NextResponse.json(
        { error: 'Missing affiliate code parameter' },
        { status: 400 }
      )
    }

    // Track the click
    const result = await trackAffiliateClick(code)

    // Redirect to the product page or content URL
    // In a real implementation, you would redirect to the actual product page
    const redirectUrl = process.env.APP_BASE_URL || 'https://bridgzee.com'
    
    return NextResponse.redirect(redirectUrl)
  } catch (error) {
    console.error('Track affiliate click error:', error)
    
    // Even if tracking fails, redirect to the destination
    const redirectUrl = process.env.APP_BASE_URL || 'https://bridgzee.com'
    return NextResponse.redirect(redirectUrl)
  }
}
