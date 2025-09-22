import prisma from './db'
import { EngagementMetricsService } from './engagement-metrics-service'

// Analytics Service
export class AnalyticsService {
  // Get comprehensive analytics for a creator
  static async getCreatorAnalytics(creatorId: string, timeframe: 'day' | 'week' | 'month' = 'week') {
    try {
      // Get date range based on timeframe
      const endDate = new Date()
      const startDate = new Date()
      
      switch (timeframe) {
        case 'day':
          startDate.setDate(startDate.getDate() - 1)
          break
        case 'week':
          startDate.setDate(startDate.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1)
          break
      }
      
      // Get creator's content
      const contents = await prisma.content.findMany({
        where: { 
          creatorId,
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          engagementMetrics: true,
          product: {
            select: {
              name: true
            }
          }
        }
      })
      
      // Calculate content statistics
      const contentStats = {
        total: contents.length,
        approved: contents.filter(c => c.status === 'APPROVED').length,
        published: contents.filter(c => c.status === 'PUBLISHED').length,
        winners: contents.filter(c => c.isWinner).length
      }
      
      // Calculate engagement metrics
      const engagementMetrics = contents.reduce((acc, content) => {
        content.engagementMetrics.forEach(metric => {
          acc.views += metric.views
          acc.likes += metric.likes
          acc.shares += metric.shares
          acc.comments += metric.comments
          acc.saves += metric.saves
          acc.clicks += metric.clicks
          acc.impressions += metric.impressions
          acc.revenue += metric.revenue
        })
        return acc
      }, {
        views: 0,
        likes: 0,
        shares: 0,
        comments: 0,
        saves: 0,
        clicks: 0,
        impressions: 0,
        revenue: 0.0
      })
      
      // Calculate engagement rate
      const engagementRate = engagementMetrics.impressions > 0 
        ? (engagementMetrics.likes + engagementMetrics.shares + engagementMetrics.comments) / engagementMetrics.impressions * 100
        : 0
      
      // Get top performing content
      const topContent = [...contents]
        .sort((a, b) => (b.likes || 0) - (a.likes || 0))
        .slice(0, 5)
        .map(content => ({
          id: content.id,
          title: content.title,
          likes: content.likes || 0,
          views: content.views || 0,
          contentType: content.contentType
        }))
      
      // Get earnings data
      const commissionPayments = await prisma.commissionPayment.findMany({
        where: {
          creatorId,
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })
      
      const totalEarnings = commissionPayments.reduce((sum, payment) => sum + payment.amount, 0)
      const platformFees = commissionPayments.reduce((sum, payment) => sum + payment.platformFee, 0)
      
      return {
        success: true,
        period: {
          start: startDate,
          end: endDate
        },
        content: contentStats,
        engagement: {
          ...engagementMetrics,
          engagementRate: parseFloat(engagementRate.toFixed(2))
        },
        earnings: {
          total: parseFloat(totalEarnings.toFixed(2)),
          platformFees: parseFloat(platformFees.toFixed(2)),
          net: parseFloat((totalEarnings - platformFees).toFixed(2))
        },
        topContent
      }
    } catch (error) {
      console.error('Get creator analytics error:', error)
      throw new Error(`Failed to get creator analytics: ${error.message}`)
    }
  }
  
  // Get comprehensive analytics for the platform (admin)
  static async getPlatformAnalytics(timeframe: 'day' | 'week' | 'month' = 'week') {
    try {
      // Get date range based on timeframe
      const endDate = new Date()
      const startDate = new Date()
      
      switch (timeframe) {
        case 'day':
          startDate.setDate(startDate.getDate() - 1)
          break
        case 'week':
          startDate.setDate(startDate.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1)
          break
      }
      
      // Get platform statistics
      const totalUsers = await prisma.user.count()
      const totalBusinesses = await prisma.user.count({
        where: { role: 'BUSINESS' }
      })
      const totalCreators = await prisma.user.count({
        where: { role: 'CREATOR' }
      })
      
      const newUsers = await prisma.user.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })
      
      // Get content statistics
      const totalContent = await prisma.content.count()
      const newContent = await prisma.content.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })
      
      const publishedContent = await prisma.content.count({
        where: { status: 'PUBLISHED' }
      })
      
      const winningContent = await prisma.content.count({
        where: { isWinner: true }
      })
      
      // Get product statistics
      const totalProducts = await prisma.product.count()
      const activeProducts = await prisma.product.count({
        where: { isActive: true }
      })
      
      // Get engagement metrics
      const engagementData = await EngagementMetricsService.getPlatformEngagementMetrics('all')
      
      // Get payment statistics
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          },
          status: 'COMPLETED'
        }
      })
      
      const subscriptionRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0)
      
      const commissionPayments = await prisma.commissionPayment.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })
      
      const commissionRevenue = commissionPayments.reduce((sum, payment) => sum + payment.platformFee, 0)
      
      // Get subscription tier distribution
      const tierDistribution = await prisma.subscription.groupBy({
        by: ['tier'],
        _count: {
          tier: true
        }
      })
      
      return {
        success: true,
        period: {
          start: startDate,
          end: endDate
        },
        users: {
          total: totalUsers,
          businesses: totalBusinesses,
          creators: totalCreators,
          new: newUsers
        },
        content: {
          total: totalContent,
          new: newContent,
          published: publishedContent,
          winners: winningContent
        },
        products: {
          total: totalProducts,
          active: activeProducts
        },
        engagement: engagementData.totals,
        revenue: {
          subscriptions: subscriptionRevenue / 100, // Convert cents to dollars
          commissions: parseFloat(commissionRevenue.toFixed(2)),
          total: parseFloat((subscriptionRevenue / 100 + commissionRevenue).toFixed(2))
        },
        subscriptions: {
          tiers: tierDistribution
        }
      }
    } catch (error) {
      console.error('Get platform analytics error:', error)
      throw new Error(`Failed to get platform analytics: ${error.message}`)
    }
  }
  
  // Get time series data for charts
  static async getAnalyticsTimeSeries(
    userId: string | null, 
    metric: 'views' | 'likes' | 'revenue' | 'content', 
    timeframe: 'day' | 'week' | 'month' = 'week'
  ) {
    try {
      // Get date range based on timeframe
      const endDate = new Date()
      const startDate = new Date()
      
      // Set up date buckets
      const dateBuckets: Record<string, any> = {}
      
      switch (timeframe) {
        case 'day':
          startDate.setDate(startDate.getDate() - 7)
          // Create buckets for each day
          for (let i = 6; i >= 0; i--) {
            const date = new Date()
            date.setDate(date.getDate() - i)
            const dateStr = date.toISOString().split('T')[0]
            dateBuckets[dateStr] = { views: 0, likes: 0, revenue: 0, content: 0 }
          }
          break
        case 'week':
          startDate.setDate(startDate.getDate() - 28)
          // Create buckets for each week
          for (let i = 3; i >= 0; i--) {
            const date = new Date()
            date.setDate(date.getDate() - (i * 7))
            const week = `Week ${Math.ceil((date.getDate() + 7 - date.getDay()) / 7)}`
            dateBuckets[week] = { views: 0, likes: 0, revenue: 0, content: 0 }
          }
          break
        case 'month':
          startDate.setMonth(startDate.getMonth() - 6)
          // Create buckets for each month
          for (let i = 5; i >= 0; i--) {
            const date = new Date()
            date.setMonth(date.getMonth() - i)
            const month = date.toLocaleString('default', { month: 'short' })
            dateBuckets[month] = { views: 0, likes: 0, revenue: 0, content: 0 }
          }
          break
      }
      
      // Get time series data based on user context
      if (userId) {
        // Creator analytics
        const contents = await prisma.content.findMany({
          where: {
            creatorId: userId,
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          },
          include: {
            engagementMetrics: true
          }
        })
        
        // Aggregate data by date
        contents.forEach(content => {
          const dateStr = content.createdAt.toISOString().split('T')[0]
          const bucketKey = Object.keys(dateBuckets).find(key => key.includes(dateStr.split('-')[2])) || Object.keys(dateBuckets)[0]
          
          if (dateBuckets[bucketKey]) {
            content.engagementMetrics.forEach(metric => {
              dateBuckets[bucketKey].views += metric.views
              dateBuckets[bucketKey].likes += metric.likes
              dateBuckets[bucketKey].revenue += metric.revenue
            })
            dateBuckets[bucketKey].content += 1
          }
        })
      } else {
        // Platform analytics
        const engagementMetrics = await prisma.engagementMetric.findMany({
          where: {
            content: {
              createdAt: {
                gte: startDate,
                lte: endDate
              }
            }
          }
        })
        
        const contents = await prisma.content.findMany({
          where: {
            createdAt: {
              gte: startDate,
              lte: endDate
            }
          }
        })
        
        // Aggregate data by date
        engagementMetrics.forEach(metric => {
          const dateStr = metric.content.createdAt.toISOString().split('T')[0]
          const bucketKey = Object.keys(dateBuckets).find(key => key.includes(dateStr.split('-')[2])) || Object.keys(dateBuckets)[0]
          
          if (dateBuckets[bucketKey]) {
            dateBuckets[bucketKey].views += metric.views
            dateBuckets[bucketKey].likes += metric.likes
            dateBuckets[bucketKey].revenue += metric.revenue
          }
        })
        
        contents.forEach(content => {
          const dateStr = content.createdAt.toISOString().split('T')[0]
          const bucketKey = Object.keys(dateBuckets).find(key => key.includes(dateStr.split('-')[2])) || Object.keys(dateBuckets)[0]
          
          if (dateBuckets[bucketKey]) {
            dateBuckets[bucketKey].content += 1
          }
        })
      }
      
      return {
        success: true,
        data: Object.entries(dateBuckets).map(([date, metrics]) => ({
          date,
          ...metrics
        }))
      }
    } catch (error) {
      console.error('Get analytics time series error:', error)
      throw new Error(`Failed to get analytics time series: ${error.message}`)
    }
  }
}
