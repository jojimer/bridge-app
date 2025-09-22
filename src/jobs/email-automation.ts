// Email Automation Jobs
import { NotificationService } from '@/lib/notification-service'
import prisma from '@/lib/db'
import { EmailMarketingService } from '@/lib/email-service'

// Job to send contest reminders
export async function sendContestReminders() {
  try {
    console.log('Sending contest reminders...')
    
    // Get all active creators
    const creators = await prisma.user.findMany({
      where: {
        role: 'CREATOR',
        subscription: {
          isActive: true
        }
      }
    })
    
    let successCount = 0
    let errorCount = 0
    
    // Send reminder to each creator
    for (const creator of creators) {
      try {
        await EmailMarketingService.sendContestReminder(creator.id)
        // Also create a notification
        await NotificationService.createContestReminderNotification(creator.id)
          .catch(error => {
            console.error(`Failed to create notification for ${creator.email}:`, error)
            // Don't fail the whole job if notification creation fails
          })
        successCount++
      } catch (error) {
        console.error(`Failed to send contest reminder to ${creator.email}:`, error)
        errorCount++
      }
    }
    
    console.log(`Contest reminders job completed. Success: ${successCount}, Errors: ${errorCount}`)
    return {
      success: true,
      sent: successCount,
      errors: errorCount
    }
  } catch (error) {
    console.error('Send contest reminders job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Job to send subscription reminders
export async function sendSubscriptionReminders() {
  try {
    console.log('Sending subscription reminders...')
    
    // Get users with subscriptions expiring soon (in 3 days)
    const threeDaysFromNow = new Date()
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)
    
    const users = await prisma.user.findMany({
      where: {
        subscription: {
          endDate: {
            lte: threeDaysFromNow
          },
          isActive: true
        }
      },
      include: {
        subscription: true
      }
    })
    
    let successCount = 0
    let errorCount = 0
    
    // Send reminder to each user
    for (const user of users) {
      try {
        await EmailMarketingService.sendSubscriptionReminder(user.id)
        // Also create a notification
        await NotificationService.createSubscriptionReminderNotification(user.id, user.subscription!.tier)
          .catch(error => {
            console.error(`Failed to create notification for ${user.email}:`, error)
            // Don't fail the whole job if notification creation fails
          })
        successCount++
      } catch (error) {
        console.error(`Failed to send subscription reminder to ${user.email}:`, error)
        errorCount++
      }
    }
    
    console.log(`Subscription reminders job completed. Success: ${successCount}, Errors: ${errorCount}`)
    return {
      success: true,
      sent: successCount,
      errors: errorCount
    }
  } catch (error) {
    console.error('Send subscription reminders job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Job to send content approval notifications
export async function sendContentApprovalNotifications() {
  try {
    console.log('Sending content approval notifications...')
    
    // Get recently approved content (approved in the last hour)
    const oneHourAgo = new Date()
    oneHourAgo.setHours(oneHourAgo.getHours() - 1)
    
    const approvedContent = await prisma.content.findMany({
      where: {
        status: 'APPROVED',
        updatedAt: {
          gte: oneHourAgo
        }
      },
      include: {
        creator: true
      }
    })
    
    let successCount = 0
    let errorCount = 0
    
    // Send notification for each approved content
    for (const content of approvedContent) {
      try {
        await EmailMarketingService.sendContentApproved(content.creatorId, content.id)
        // Also create a notification
        await NotificationService.createContentApprovedNotification(
          content.creatorId, 
          content.id, 
          content.title
        ).catch(error => {
          console.error(`Failed to create notification for content ${content.id}:`, error)
        })
        successCount++
      } catch (error) {
        console.error(`Failed to send content approval notification for ${content.id}:`, error)
        errorCount++
      }
    }
    
    console.log(`Content approval notifications job completed. Success: ${successCount}, Errors: ${errorCount}`)
    return {
      success: true,
      sent: successCount,
      errors: errorCount
    }
  } catch (error) {
    console.error('Send content approval notifications job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Job to send content publication notifications
export async function sendContentPublicationNotifications() {
  try {
    console.log('Sending content publication notifications...')
    
    // Get recently published content (published in the last hour)
    const oneHourAgo = new Date()
    oneHourAgo.setHours(oneHourAgo.getHours() - 1)
    
    const publishedContent = await prisma.content.findMany({
      where: {
        status: 'PUBLISHED',
        publishedAt: {
          gte: oneHourAgo
        }
      },
      include: {
        creator: true,
        scheduledPosts: true
      }
    })
    
    let successCount = 0
    let errorCount = 0
    
    // Send notification for each published content
    for (const content of publishedContent) {
      try {
        // Get the platform from scheduled posts
        const platform = content.scheduledPosts[0]?.platform || 'social media'
        await EmailMarketingService.sendContentPublished(content.creatorId, content.id, platform)
        // Also create a notification
        await NotificationService.createContentPublishedNotification(
          content.creatorId, 
          content.id, 
          content.title,
          platform
        ).catch(error => {
          console.error(`Failed to create notification for content ${content.id}:`, error)
        })
        successCount++
      } catch (error) {
        console.error(`Failed to send content publication notification for ${content.id}:`, error)
        errorCount++
      }
    }
    
    console.log(`Content publication notifications job completed. Success: ${successCount}, Errors: ${errorCount}`)
    return {
      success: true,
      sent: successCount,
      errors: errorCount
    }
  } catch (error) {
    console.error('Send content publication notifications job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Job to send contest winner notifications
export async function sendContestWinnerNotifications() {
  try {
    console.log('Sending contest winner notifications...')
    
    // Get recently selected winners (selected in the last day)
    const oneDayAgo = new Date()
    oneDayAgo.setDate(oneDayAgo.getDate() - 1)
    
    const winningContent = await prisma.content.findMany({
      where: {
        isWinner: true,
        updatedAt: {
          gte: oneDayAgo
        }
      },
      include: {
        creator: true
      }
    })
    
    let successCount = 0
    let errorCount = 0
    
    // Send notification for each winner
    for (const content of winningContent) {
      try {
        await EmailMarketingService.sendContentWinner(content.creatorId, content.id)
        // Also create a notification
        await NotificationService.createContentWinnerNotification(
          content.creatorId, 
          content.id, 
          content.title
        ).catch(error => {
          console.error(`Failed to create notification for content ${content.id}:`, error)
        })
        successCount++
      } catch (error) {
        console.error(`Failed to send contest winner notification for ${content.id}:`, error)
        errorCount++
      }
    }
    
    console.log(`Contest winner notifications job completed. Success: ${successCount}, Errors: ${errorCount}`)
    return {
      success: true,
      sent: successCount,
      errors: errorCount
    }
  } catch (error) {
    console.error('Send contest winner notifications job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Main email automation job that runs all sub-jobs
export async function runEmailAutomation() {
  try {
    console.log('Starting email automation jobs...')
    
    // Run all email jobs
    const results = await Promise.allSettled([
      sendContestReminders(),
      sendSubscriptionReminders(),
      sendContentApprovalNotifications(),
      sendContentPublicationNotifications(),
      sendContestWinnerNotifications()
    ])
    
    // Log results
    results.forEach((result, index) => {
      const jobNames = [
        'Contest Reminders',
        'Subscription Reminders',
        'Content Approval Notifications',
        'Content Publication Notifications',
        'Contest Winner Notifications'
      ]
      
      if (result.status === 'fulfilled') {
        console.log(`${jobNames[index]}:`, result.value)
      } else {
        console.error(`${jobNames[index]} failed:`, result.reason)
      }
    })
    
    console.log('Email automation jobs completed.')
    return {
      success: true,
      jobs: results.length
    }
  } catch (error) {
    console.error('Email automation job error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
