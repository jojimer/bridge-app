import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/user'
import { NotificationService } from '@/lib/notification-service'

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
    const { notificationId, markAll } = body

    let result
    if (markAll) {
      // Mark all notifications as read
      result = await NotificationService.markAllAsRead(user.id)
    } else if (notificationId) {
      // Mark specific notification as read
      result = await NotificationService.markAsRead(notificationId, user.id)
    } else {
      return NextResponse.json(
        { error: 'Missing notificationId or markAll parameter' },
        { status: 400 }
      )
    }

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('Mark notification as read error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
