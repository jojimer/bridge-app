'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const router = useRouter()

  useEffect(() => {
    fetchNotifications()
  }, [filter])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/notifications/list?${filter === 'unread' ? 'unreadOnly=true' : ''}&limit=50`)
      const data = await response.json()
      
      if (response.ok) {
        setNotifications(data.notifications)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch notifications')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notificationId })
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        ))
        showSuccessToast('Success', 'Notification marked as read')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to mark notification as read')
    }
  }

  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ markAll: true })
      })
      
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
        showSuccessToast('Success', 'All notifications marked as read')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to mark all notifications as read')
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
     // In a real app, you would have a delete endpoint
     setNotifications(prev => prev.filter(n => n.id !== notificationId))
      showSuccessToast('Success', 'Notification deleted')
    } catch (error) {
      showErrorToast('Error', 'Failed to delete notification')
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'CONTENT_APPROVED':
      case 'CONTENT_PUBLISHED':
      case 'CONTENT_WINNER':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'CONTEST_REMINDER':
      case 'SUBSCRIPTION_REMINDER':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      default:
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'CONTENT_APPROVED':
      case 'CONTENT_PUBLISHED':
      case 'CONTENT_WINNER':
        return 'border-l-green-500'
      case 'CONTEST_REMINDER':
      case 'SUBSCRIPTION_REMINDER':
        return 'border-l-yellow-500'
      default:
        return 'border-l-blue-500'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Manage your notifications and alerts</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'} 
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button 
            variant={filter === 'unread' ? 'default' : 'outline'} 
            onClick={() => setFilter('unread')}
          >
            Unread
          </Button>
          {notifications.some(n => !n.read) && (
            <Button onClick={markAllAsRead}>
              Mark All as Read
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>
            {filter === 'all' 
              ? `You have ${notifications.length} notifications` 
              : `You have ${notifications.length} unread notifications`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p>Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {filter === 'all' 
                  ? 'You have no notifications' 
                  : 'You have no unread notifications'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className={`p-4 border rounded-lg ${getNotificationTypeColor(notification.type)} border-l-4 ${!notification.read ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex justify-between">
                    <div className="flex items-start gap-3">
                      {getNotificationIcon(notification.type)}
                      <div>
                        <h3 className="font-medium">{notification.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notification.read && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark as Read
                        </Button>
                      )}
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => deleteNotification(notification.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {notification.actionUrl && (
                    <div className="mt-3">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => router.push(notification.actionUrl)}
                      >
                        View Details
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
