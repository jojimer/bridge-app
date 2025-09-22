// Email Service for Marketing Automation
import { nanoid } from 'nanoid'
import prisma from './db'

// Mock email provider - in a real implementation, this would be SendGrid, Mailgun, etc.
const EMAIL_PROVIDER = {
  // Simulate sending an email
  async sendEmail(to: string, subject: string, html: string, from: string = 'noreply@bridgzee.com') {
    console.log(`Sending email to ${to} from ${from}`)
    console.log(`Subject: ${subject}`)
    console.log(`Content: ${html.substring(0, 100)}...`)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // Simulate successful send
    return {
      success: true,
      messageId: `msg_${nanoid()}`,
      timestamp: new Date().toISOString()
    }
  }
}

// Email templates
const EMAIL_TEMPLATES = {
  welcome: {
    subject: 'Welcome to Bridgzee! Get Started with AI Content Creation',
    html: (username: string) => `
      <h1>Welcome to Bridgzee, ${username}!</h1>
      <p>Thank you for joining our community of content creators and businesses.</p>
      <p>Here's what you can do next:</p>
      <ul>
        <li>Explore our AI content creation tools</li>
        <li>Browse products to create content for</li>
        <li>Join weekly contests to earn commissions</li>
      </ul>
      <p><a href="https://bridgzee.com/dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a></p>
    `
  },
  
  contestReminder: {
    subject: 'Weekly Contest Reminder - Submit Your Content!',
    html: (username: string) => `
      <h1>Weekly Contest Reminder, ${username}!</h1>
      <p>Don't forget to submit your content for this week's contest.</p>
      <p>Join the community in creating amazing promotional content and earn commissions.</p>
      <p><a href="https://bridgzee.com/creator-dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Submit Content</a></p>
    `
  },
  
  contentApproved: {
    subject: 'Your Content Has Been Approved!',
    html: (username: string, title: string) => `
      <h1>Great News, ${username}!</h1>
      <p>Your content "${title}" has been approved and will be featured in our social media channels.</p>
      <p>Keep up the amazing work!</p>
      <p><a href="https://bridgzee.com/creator-dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Your Content</a></p>
    `
  },
  
  contentPublished: {
    subject: 'Your Content Is Live!',
    html: (username: string, title: string, platform: string) => `
      <h1>Your Content Is Live, ${username}!</h1>
      <p>Your content "${title}" has been published to ${platform}.</p>
      <p>Check it out and share it with your network!</p>
      <p><a href="https://bridgzee.com/creator-dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Performance</a></p>
    `
  },
  
  contentWinner: {
    subject: 'Congratulations! You Won This Week\'s Contest!',
    html: (username: string, title: string) => `
      <h1>Congratulations, ${username}!</h1>
      <p>Your content "${title}" has won this week's contest!</p>
      <p>You'll receive your commission payment soon. Keep up the fantastic work!</p>
      <p><a href="https://bridgzee.com/creator-dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Earnings</a></p>
    `
  },
  
  subscriptionReminder: {
    subject: 'Your Subscription Is About to Renew',
    html: (username: string, tier: string, amount: number) => `
      <h1>Subscription Reminder, ${username}</h1>
      <p>Your ${tier} subscription will renew soon.</p>
      <p>Amount: $${amount.toFixed(2)}</p>
      <p><a href="https://bridgzee.com/dashboard" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Manage Subscription</a></p>
    `
  }
}

// Email Marketing Service
export class EmailMarketingService {
  // Send welcome email to new users
  static async sendWelcomeEmail(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { subscription: true }
      })
      
      if (!user) {
        throw new Error('User not found')
      }
      
      const template = EMAIL_TEMPLATES.welcome
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'WELCOME',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send welcome email error:', error)
      throw new Error(`Failed to send welcome email: ${error.message}`)
    }
  }
  
  // Send contest reminder email
  static async sendContestReminder(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      })
      
      if (!user) {
        throw new Error('User not found')
      }
      
      // Only send to creators
      if (user.role !== 'CREATOR') {
        return { success: true, skipped: true }
      }
      
      const template = EMAIL_TEMPLATES.contestReminder
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'CONTEST_REMINDER',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send contest reminder error:', error)
      throw new Error(`Failed to send contest reminder: ${error.message}`)
    }
  }
  
  // Send content approval notification
  static async sendContentApproved(userId: string, contentId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      })
      
      if (!user) {
        throw new Error('User not found')
      }
      
      const content = await prisma.content.findUnique({
        where: { id: contentId }
      })
      
      if (!content) {
        throw new Error('Content not found')
      }
      
      const template = EMAIL_TEMPLATES.contentApproved
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username, content.title)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'CONTENT_APPROVED',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId,
          contentId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send content approved email error:', error)
      throw new Error(`Failed to send content approved email: ${error.message}`)
    }
  }
  
  // Send content published notification
  static async sendContentPublished(userId: string, contentId: string, platform: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      })
      
      if (!user) {
        throw new Error('User not found')
      }
      
      const content = await prisma.content.findUnique({
        where: { id: contentId }
      })
      
      if (!content) {
        throw new Error('Content not found')
      }
      
      const template = EMAIL_TEMPLATES.contentPublished
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username, content.title, platform)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'CONTENT_PUBLISHED',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId,
          contentId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send content published email error:', error)
      throw new Error(`Failed to send content published email: ${error.message}`)
    }
  }
  
  // Send contest winner notification
  static async sendContentWinner(userId: string, contentId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      })
      
      if (!user) {
        throw new Error('User not found')
      }
      
      const content = await prisma.content.findUnique({
        where: { id: contentId }
      })
      
      if (!content) {
        throw new Error('Content not found')
      }
      
      const template = EMAIL_TEMPLATES.contentWinner
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username, content.title)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'CONTENT_WINNER',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId,
          contentId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send content winner email error:', error)
      throw new Error(`Failed to send content winner email: ${error.message}`)
    }
  }
  
  // Send subscription reminder
  static async sendSubscriptionReminder(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { subscription: true }
      })
      
      if (!user || !user.subscription) {
        throw new Error('User or subscription not found')
      }
      
      // Calculate amount based on tier
      const subscriptionPrices: Record<string, number> = {
        'FREE': 0,
        'PRO': 49,
        'ENTERPRISE': 499,
        'ELITE': 199
      }
      
      const amount = subscriptionPrices[user.subscription.tier] || 0
      
      if (amount === 0) {
        return { success: true, skipped: true }
      }
      
      const template = EMAIL_TEMPLATES.subscriptionReminder
      const result = await EMAIL_PROVIDER.sendEmail(
        user.email,
        template.subject,
        template.html(user.username, user.subscription.tier, amount)
      )
      
      // Log email activity
      await prisma.emailLog.create({
        data: {
          userId,
          type: 'SUBSCRIPTION_REMINDER',
          subject: template.subject,
          status: 'SENT',
          providerMessageId: result.messageId
        }
      })
      
      return {
        success: true,
        messageId: result.messageId
      }
    } catch (error) {
      console.error('Send subscription reminder error:', error)
      throw new Error(`Failed to send subscription reminder: ${error.message}`)
    }
  }
  
  // Send bulk emails (for newsletters, announcements, etc.)
  static async sendBulkEmail(userIds: string[], templateType: string, customData?: any) {
    try {
      const results = []
      
      for (const userId of userIds) {
        try {
          const user = await prisma.user.findUnique({
            where: { id: userId }
          })
          
          if (!user) continue
          
          let template
          switch (templateType) {
            case 'newsletter':
              template = {
                subject: 'Bridgzee Newsletter',
                html: `<h1>Bridgzee Newsletter</h1><p>Here's what's new this week...</p>`
              }
              break
            case 'announcement':
              template = {
                subject: 'Important Announcement',
                html: `<h1>Important Announcement</h1><p>${customData?.message || 'Important update from Bridgzee'}</p>`
              }
              break
            default:
              continue
          }
          
          const result = await EMAIL_PROVIDER.sendEmail(
            user.email,
            template.subject,
            template.html
          )
          
          // Log email activity
          await prisma.emailLog.create({
            data: {
              userId,
              type: templateType.toUpperCase(),
              subject: template.subject,
              status: 'SENT',
              providerMessageId: result.messageId
            }
          })
          
          results.push({
            userId,
            success: true,
            messageId: result.messageId
          })
        } catch (userError) {
          results.push({
            userId,
            success: false,
            error: userError.message
          })
        }
      }
      
      return {
        success: true,
        results
      }
    } catch (error) {
      console.error('Send bulk email error:', error)
      throw new Error(`Failed to send bulk emails: ${error.message}`)
    }
  }
  
  // Get email statistics
  static async getEmailStats(userId?: string) {
    try {
      const whereClause = userId ? { userId } : {}
      
      const totalEmails = await prisma.emailLog.count({
        where: whereClause
      })
      
      const sentEmails = await prisma.emailLog.count({
        where: {
          ...whereClause,
          status: 'SENT'
        }
      })
      
      const openedEmails = await prisma.emailLog.count({
        where: {
          ...whereClause,
          status: 'OPENED'
        }
      })
      
      const emailTypes = await prisma.emailLog.groupBy({
        by: ['type'],
        where: whereClause,
        _count: true
      })
      
      return {
        success: true,
        stats: {
          total: totalEmails,
          sent: sentEmails,
          opened: openedEmails,
          openRate: sentEmails > 0 ? (openedEmails / sentEmails) * 100 : 0,
          types: emailTypes
        }
      }
    } catch (error) {
      console.error('Get email stats error:', error)
      throw new Error(`Failed to get email stats: ${error.message}`)
    }
  }
}

// Extend Prisma schema with email log model in code (would be in actual schema file)
/*
model EmailLog {
  id                String   @id @default(uuid())
  userId            String
  user              User     @relation(fields: [userId], references: [id])
  type              String   // WELCOME, CONTEST_REMINDER, CONTENT_APPROVED, etc.
  subject           String
  contentId         String?
  content           Content? @relation(fields: [contentId], references: [id])
  status            String   @default("SENT") // SENT, OPENED, BOUNCED, SPAM
  providerMessageId String?
  sentAt            DateTime @default(now())
  openedAt          DateTime?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
*/
