import prisma from './db'
import { nanoid } from 'nanoid'

// Engagement Metrics Service
export class EngagementMetricsService {
  // Record engagement metrics for a content post
  static async recordEngagementMetrics(
    contentId: string,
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
      revenue?: number
    }
  ) {
    try {
      // Get the content
      const content = await prisma.content.findUnique({
        where: { id: contentId }
      })
      
      if (!content) {
        throw new Error('Content not found')
      }
      
      // Calculate engagement rate (likes + shares + comments) / impressions
      const totalEngagement = (metrics.likes || 0) + (metrics.shares || 0) + (metrics.comments || 0)
      const engagementRate = metrics.impressions && metrics.impressions > 0 
        ? totalEngagement / metrics.impressions 
        : 0
      
      // Create engagement metric record
      const engagementMetric = await prisma.engagementMetric.create({
        data: {
          contentId,
          platform,
          views: metrics.views || 0,
          likes: metrics.likes || 0,
          shares: metrics.shares || 0,
          comments: metrics.comments || 0,
          saves: metrics.saves || 0,
          clicks: metrics.clicks || 0,
          impressions: metrics.impressions || 0,
          reach: metrics.reach || 0,
          engagementRate,
          revenue: metrics.revenue || 0.0
        }
      })
      
      // Update content with latest metrics
      await prisma.content.update({
        where: { id: contentId },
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
      console.error('Record engagement metrics error:', error)
      throw new Error(`Failed to record engagement metrics: ${error.message}`)
    }
  }
  
  // Get engagement metrics for a content
  static async getContentEngagementMetrics(contentId: string) {
    try {
      const engagementMetrics = await prisma.engagementMetric.findMany({
        where: { contentId },
        orderBy: { recordedAt: 'desc' }
      })
      
      // Calculate totals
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
      
      return {
        success: true,
        metrics: engagementMetrics,
        totals: {
          ...totals,
          avgEngagementRate
        }
      }
    } catch (error) {
      console.error('Get content engagement metrics error:', error)
      throw new Error(`Failed to get content engagement metrics: ${error.message}`)
    }
  }
  
  // Get engagement metrics for a creator
  static async getCreatorEngagementMetrics(creatorId: string) {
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
          metrics: [],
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
      
      // Get all engagement metrics for creator's content
      const engagementMetrics = await prisma.engagementMetric.findMany({
        where: { 
          contentId: { 
            in: contentIds 
          }
        },
        orderBy: { recordedAt: 'desc' }
      })
      
      // Calculate totals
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
      
      return {
        success: true,
        metrics: engagementMetrics,
        totals: {
          ...totals,
          avgEngagementRate
        }
      }
    } catch (error) {
      console.error('Get creator engagement metrics error:', error)
      throw new Error(`Failed to get creator engagement metrics: ${error.message}`)
    }
  }
  
  // Get platform-specific engagement metrics
  static async getPlatformEngagementMetrics(platform: string) {
    try {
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
        orderBy: { recordedAt: 'desc' }
      })
      
      // Calculate totals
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
      
      return {
        success: true,
        metrics: engagementMetrics,
        totals: {
          ...totals,
          avgEngagementRate
        }
      }
    } catch (error) {
      console.error('Get platform engagement metrics error:', error)
      throw new Error(`Failed to get platform engagement metrics: ${error.message}`)
    }
  }
  
  // Get top performing content
  static async getTopPerformingContent(limit: number = 10) {
    try {
      const topContent = await prisma.content.findMany({
        take: limit,
        orderBy: {
          likes: 'desc'
        },
        include: {
          creator: {
            select: {
              username: true
            }
          },
          product: {
            select: {
              name: true
            }
          }
        }
      })
      
      return {
        success: true,
        content: topContent
      }
    } catch (error) {
      console.error('Get top performing content error:', error)
      throw new Error(`Failed to get top performing content: ${error.message}`)
    }
  }
}
