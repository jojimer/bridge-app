// Notification Service
import prisma from './db'
import { nanoid } from 'nanoid'

// Notification types
export type NotificationType = 
  | 'CONTENT_APPROVED'
  | 'CONTENT_PUBLISHED'
  | 'CONTENT_WINNER'
  | 'CONTEST_REMINDER'
  | 'SUBSCRIPTION_REMINDER'
  | 'NEW_CONTENT_SUBMISSION'
  | 'FEEDBACK_RECEIVED'

// Notification Service
export class NotificationService {
  // Create a new notification
  static async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    actionUrl?: string,
    metadata?: any
  ) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId,
          type,
          title,
          message,
          actionUrl,
          metadata
        }
      })
      
      return {
        success: true,
        notification
      }
    } catch (error) {
      console.error('Create notification error:', error)
      throw new Error(`Failed to create notification: ${error.message}`)
    }
  }
  
  // Get notifications for a user
  static async getUserNotifications(userId: string, limit: number = 10, unreadOnly: boolean = false) {
    try {
      const whereClause: any = { userId }
      if (unreadOnly) {
        whereClause.read = false
      }
      
      const notifications = await prisma.notification.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc'
        },
        take: limit
      })
      
      return {
        success: true,
        notifications
      }
    } catch (error) {
      console.error('Get user notifications error:', error)
      throw new Error(`Failed to get user notifications: ${error.message}`)
    }
  }
  
  // Mark notification as read
  static async markAsRead(notificationId: string, userId: string) {
    try {
      const notification = await prisma.notification.update({
        where: {
          id: notificationId,
          userId
        },
        data: {
          read: true
        }
      })
      
      return {
        success: true,
        notification
      }
    } catch (error) {
      console.error('Mark notification as read error:', error)
      throw new Error(`Failed to mark notification as read: ${error.message}`)
    }
  }
  
  // Mark all notifications as read
  static async markAllAsRead(userId: string) {
    try {
      const result = await prisma.notification.updateMany({
        where: {
          userId,
          read: false
        },
        data: {
          read: true
        }
      })
      
      return {
        success: true,
        count: result.count
      }
    } catch (error) {
      console.error('Mark all notifications as read error:', error)
      throw new Error(`Failed to mark all notifications as read: ${error.message}`)
    }
  }
  
  // Delete notification
  static async deleteNotification(notificationId: string, userId: string) {
    try {
      await prisma.notification.delete({
        where: {
          id: notificationId,
          userId
        }
      })
      
      return {
        success: true
      }
    } catch (error) {
      console.error('Delete notification error:', error)
      throw new Error(`Failed to delete notification: ${error.message}`)
    }
  }
  
  // Get notification count
  static async getNotificationCount(userId: string, unreadOnly: boolean = true) {
    try {
      const whereClause: any = { userId }
      if (unreadOnly) {
        whereClause.read = false
      }
      
      const count = await prisma.notification.count({
        where: whereClause
      })
      
      return {
        success: true,
        count
      }
    } catch (error) {
      console.error('Get notification count error:', error)
      throw new Error(`Failed to get notification count: ${error.message}`)
    }
  }
  
  // Create content approval notification
  static async createContentApprovedNotification(userId: string, contentId: string, title: string) {
    return this.createNotification(
      userId,
      'CONTENT_APPROVED',
      'Content Approved!',
      `Your content "${title}" has been approved and will be featured.`,
      `/content/${contentId}`,
      { contentId }
    )
  }
  
  // Create content published notification
  static async createContentPublishedNotification(userId: string, contentId: string, title: string, platform: string) {
    return this.createNotification(
      userId,
      'CONTENT_PUBLISHED',
      'Content Live!',
      `Your content "${title}" is now live on ${platform}.`,
      `/content/${contentId}`,
      { contentId, platform }
    )
  }
  
  // Create contest winner notification
  static async createContentWinnerNotification(userId: string, contentId: string, title: string) {
    return this.createNotification(
      userId,
      'CONTENT_WINNER',
      'Congratulations! You Won!',
      `Your content "${title}" has won this week's contest!`,
      `/content/${contentId}`,
      { contentId }
    )
  }
  
  // Create contest reminder notification
  static async createContestReminderNotification(userId: string) {
    return this.createNotification(
      userId,
      'CONTEST_REMINDER',
      'Weekly Contest Reminder',
      'Don\'t forget to submit your content for this week\'s contest!',
      '/creator-dashboard',
      {}
    )
  }
  
  // Create subscription reminder notification
  static async createSubscriptionReminderNotification(userId: string, tier: string) {
    return this.createNotification(
      userId,
      'SUBSCRIPTION_REMINDER',
      'Subscription Reminder',
      `Your ${tier} subscription will renew soon.`,
      '/dashboard',
      { tier }
    )
  }
  
  // Create feedback received notification
  static async createFeedbackReceivedNotification(userId: string, contentId: string, title: string) {
    return this.createNotification(
      userId,
      'FEEDBACK_RECEIVED',
      'Feedback Received',
      `You have new feedback on your content "${title}".`,
      `/content/${contentId}`,
      { contentId }
    )
  }
}
