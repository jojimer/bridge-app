import prisma from './db'
import { nanoid } from 'nanoid'

// Social Media Analytics Service
export class SocialMediaAnalyticsService {
  // Record social media post metrics
  static async recordPostMetrics(
    postId: string,
    platform: string,
    metrics: {
      views?: number
      likes?: number
      shares?: number
      comments?: number
      saves?: number
      clicks?: number
      impressions?: number
      reach?: number
      engagementRate?: number
    }
  ) {
    try {
      // Find the scheduled post
      const scheduledPost = await prisma.scheduledPost.findUnique({
        where: { id: postId },
        include: { content: true }
      })
      
      if (!scheduledPost) {
        throw new Error('Scheduled post not found')
      }
      
      // Record engagement metrics
      const engagementMetric = await prisma.engagementMetric.create({
        data: {
          contentId: scheduledPost.contentId,
          platform,
          postId: scheduledPost.postId || undefined,
          views: metrics.views || 0,
          likes: metrics.likes || 0,
          shares: metrics.shares || 0,
          comments: metrics.comments || 0,
          saves: metrics.saves || 0,
          clicks: metrics.clicks || 0,
          impressions: metrics.impressions || 0,
          reach: metrics.reach || 0,
          engagementRate: metrics.engagementRate || 0.0
        }
      })
      
      // Update content with latest metrics
      await prisma.content.update({
        where: { id: scheduledPost.contentId },
        data: {
          views: {
            increment: metrics.views || 0
          },
          likes: {
            increment: metrics.likes || 0
          },
          shares: {
            increment: metrics.shares || 0
          },
          comments: {
            increment: metrics.comments || 0
          }
        }
      })
      
      return {
        success: true,
        engagementMetric
      }
    } catch (error) {
      console.error('Record post metrics error:', error)
      throw new Error(`Failed to record post metrics: ${error.message}`)
    }
  }
  
  // Get social media analytics for a content
  static async getContentSocialAnalytics(contentId: string) {
    try {
      // Get all engagement metrics for the content grouped by platform
      const platformMetrics = await prisma.engagementMetric.groupBy({
        by: ['platform'],
        where: { contentId },
        _sum: {
          views: true,
          likes: true,
          shares: true,
          comments: true,
          saves: true,
          clicks: true,
          impressions: true,
          reach: true,
          revenue: true
        },
        _count: true,
        _avg: {
          engagementRate: true
        }
      })
      
      // Get detailed metrics for each platform
      const detailedMetrics = await prisma.engagementMetric.findMany({
        where: { contentId },
        orderBy: { recordedAt: 'desc' },
        include: {
          content: {
            select: {
              title: true,
              contentType: true
            }
          }
        }
      })
      
      // Calculate totals
      const totals = platformMetrics.reduce((acc, platform) => {
        acc.views += platform._sum.views || 0
        acc.likes += platform._sum.likes || 0
        acc.shares += platform._sum.shares || 0
        acc.comments += platform._sum.comments || 0
        acc.saves += platform._sum.saves || 0
        acc.clicks += platform._sum.clicks || 0
        acc.impressions += platform._sum.impressions || 0
        acc.reach += platform._sum.reach || 0
        acc.revenue += platform._sum.revenue || 0
        return acc
      }, {
        views: 0,
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        clicks: 0,
        impressions: 0,
        reach: 0,
        revenue: 0.0
      })
      
      // Calculate average engagement rate
      const avgEngagementRate = platformMetrics.length > 0
        ? platformMetrics.reduce((sum, platform) => sum + (platform._avg.engagementRate || 0), 0) / platformMetrics.length
        : 0
      
      return {
        success: true,
        platforms: platformMetrics,
        details: detailedMetrics,
        totals: {
          ...totals,
          avgEngagementRate: parseFloat(avgEngagementRate.toFixed(2))
        }
      }
    } catch (error) {
      console.error('Get content social analytics error:', error)
      throw new Error(`Failed to get content social analytics: ${error.message}`)
    }
  }
  
  // Get social media analytics for a creator
  static async getCreatorSocialAnalytics(creatorId: string) {
    try {
      // Get all content by creator
      const contents = await prisma.content.findMany({
        where: { creatorId },
        select: { id: true }
      })
      
      const contentIds = contents.map(content => content.id)
      
      if (contentIds.length === 0) {
        return {
          success: true,
          platforms: [],
          totals: {
            views: 0,
            likes: 0,
            shares: 0,
            comments: 0,
            saves: 0,
            clicks: 0,
            impressions: 0,
            reach: 0,
            revenue: 0.0,
            avgEngagementRate: 0
          }
        }
      }
      
      // Get platform metrics for creator's content
      const platformMetrics = await prisma.engagementMetric.groupBy({
        by: ['platform'],
        where: { 
          contentId: { 
            in: contentIds 
          }
        },
        _sum: {
          views: true,
          likes: true,
          shares: true,
          comments: true,
          saves: true,
          clicks: true,
          impressions: true,
          reach: true,
          revenue: true
        },
        _count: true,
        _avg: {
          engagementRate: true
        }
      })
      
      // Calculate totals
      const totals = platformMetrics.reduce((acc, platform) => {
        acc.views += platform._sum.views || 0
        acc.likes += platform._sum.likes || 0
        acc.shares += platform._sum.shares || 0
        acc.comments += platform._sum.comments || 0
        acc.saves += platform._sum.saves || 0
        acc.clicks += platform._sum.clicks || 0
        acc.impressions += platform._sum.impressions || 0
        acc.reach += platform._sum.reach || 0
        acc.revenue += platform._sum.revenue || 0
        return acc
      }, {
        views: 0,
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        clicks: 0,
        impressions: 0,
        reach: 0,
        revenue: 0.0
      })
      
      // Calculate average engagement rate
      const avgEngagementRate = platformMetrics.length > 0
        ? platformMetrics.reduce((sum, platform) => sum + (platform._avg.engagementRate || 0), 0) / platformMetrics.length
        : 0
      
      return {
        success: true,
        platforms: platformMetrics,
        totals: {
          ...totals,
          avgEngagementRate: parseFloat(avgEngagementRate.toFixed(2))
        }
      }
    } catch (error) {
      console.error('Get creator social analytics error:', error)
      throw new Error(`Failed to get creator social analytics: ${error.message}`)
    }
  }
  
  // Get platform-specific performance
  static async getPlatformPerformance(platform: string) {
    try {
      // Get engagement metrics for the platform
      const engagementMetrics = await prisma.engagementMetric.findMany({
        where: { platform },
        include: {
          content: {
            include: {
              creator: {
                select: {
                  username: true
                }
              }
            }
          }
        },
        orderBy: { recordedAt: 'desc' },
        take: 50 // Limit to recent 50 posts
      })
      
      // Calculate platform totals
      const totals = engagementMetrics.reduce((acc, metric) => {
        acc.views += metric.views
        acc.likes += metric.likes
        acc.shares += metric.shares
        acc.comments += metric.comments
        acc.saves += metric.saves
        acc.clicks += metric.clicks
        acc.impressions += metric.impressions
        acc.reach += metric.reach
        acc.revenue += metric.revenue
        return acc
      }, {
        views: 0,
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        clicks: 0,
        impressions: 0,
        reach: 0,
        revenue: 0.0
      })
      
      // Calculate average engagement rate
      const avgEngagementRate = engagementMetrics.length > 0
        ? engagementMetrics.reduce((sum, metric) => sum + metric.engagementRate, 0) / engagementMetrics.length
        : 0
      
      // Get top performing content on this platform
      const topContent = [...engagementMetrics]
        .sort((a, b) => (b.likes + b.shares + b.comments) - (a.likes + a.shares + a.comments))
        .slice(0, 10)
        .map(metric => ({
          id: metric.content.id,
          title: metric.content.title,
          creator: metric.content.creator.username,
          likes: metric.likes,
          shares: metric.shares,
          comments: metric.comments,
          engagementScore: metric.likes + metric.shares + metric.comments
        }))
      
      return {
        success: true,
        platform,
        totals: {
          ...totals,
          avgEngagementRate: parseFloat(avgEngagementRate.toFixed(2))
        },
        topContent
      }
    } catch (error) {
      console.error('Get platform performance error:', error)
      throw new Error(`Failed to get platform performance: ${error.message}`)
    }
  }
  
  // Get time series data for social media metrics
  static async getSocialAnalyticsTimeSeries(
    contentId: string | null,
    platform: string | null,
    metric: 'views' | 'likes' | 'engagement' | 'reach',
    days: number = 30
  ) {
    try {
      // Calculate date range
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      // Build where clause
      const whereClause: any = {
        recordedAt: {
          gte: startDate,
          lte: endDate
        }
      }
      
      if (contentId) {
        whereClause.contentId = contentId
      }
      
      if (platform) {
        whereClause.platform = platform
      }
      
      // Get engagement metrics for the time period
      const engagementMetrics = await prisma.engagementMetric.findMany({
        where: whereClause,
        orderBy: { recordedAt: 'asc' }
      })
      
      // Group by date
      const dailyMetrics: Record<string, any> = {}
      
      // Initialize date buckets
      for (let i = 0; i <= days; i++) {
        const date = new Date()
        date.setDate(date.getDate() - (days - i))
        const dateStr = date.toISOString().split('T')[0]
        dailyMetrics[dateStr] = {
          views: 0,
          likes: 0,
          shares: 0,
          comments: 0,
          reach: 0,
          count: 0
        }
      }
      
      // Aggregate metrics by date
      engagementMetrics.forEach(metric => {
        const dateStr = metric.recordedAt.toISOString().split('T')[0]
        if (dailyMetrics[dateStr]) {
          dailyMetrics[dateStr].views += metric.views
          dailyMetrics[dateStr].likes += metric.likes
          dailyMetrics[dateStr].shares += metric.shares
          dailyMetrics[dateStr].comments += metric.comments
          dailyMetrics[dateStr].reach += metric.reach
          dailyMetrics[dateStr].count += 1
        }
      })
      
      // Convert to time series data
      const timeSeries = Object.entries(dailyMetrics).map(([date, metrics]) => ({
        date,
        views: metrics.views,
        likes: metrics.likes,
        engagement: metrics.likes + metrics.shares + metrics.comments,
        reach: metrics.reach
      }))
      
      return {
        success: true,
        data: timeSeries
      }
    } catch (error) {
      console.error('Get social analytics time series error:', error)
      throw new Error(`Failed to get social analytics time series: ${error.message}`)
    }
  }
}
