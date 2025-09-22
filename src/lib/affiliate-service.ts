import prisma from './db'
import { nanoid } from 'nanoid'

// Generate a unique affiliate link for content
export async function generateAffiliateLink(
  contentId: string,
  platform: string,
  baseUrl: string = process.env.APP_BASE_URL || 'https://bridgzee.com'
) {
  try {
    // Check if content exists
    const content = await prisma.content.findUnique({
      where: { id: contentId }
    })

    if (!content) {
      throw new Error('Content not found')
    }

    // Generate unique affiliate code
    const affiliateCode = nanoid(10)

    // Create affiliate URL
    const affiliateUrl = `${baseUrl}/r/${affiliateCode}`

    // Create affiliate link record
    const affiliateLink = await prisma.affiliateLink.create({
      data: {
        contentId,
        platform,
        affiliateUrl,
        clicks: 0,
        purchases: 0,
        revenue: 0.0
      }
    })

    // Update content with affiliate link
    await prisma.content.update({
      where: { id: contentId },
      data: {
        affiliateLink: affiliateUrl
      }
    })

    return {
      success: true,
      affiliateLink: {
        id: affiliateLink.id,
        url: affiliateUrl,
        code: affiliateCode
      }
    }
  } catch (error) {
    console.error('Error generating affiliate link:', error)
    throw new Error(`Failed to generate affiliate link: ${error.message}`)
  }
}

// Track affiliate link click
export async function trackAffiliateClick(affiliateCode: string) {
  try {
    // Find affiliate link by code (extracted from URL)
    const affiliateLink = await prisma.affiliateLink.findFirst({
      where: {
        affiliateUrl: {
          endsWith: affiliateCode
        }
      }
    })

    if (!affiliateLink) {
      throw new Error('Affiliate link not found')
    }

    // Increment click count
    const updatedLink = await prisma.affiliateLink.update({
      where: { id: affiliateLink.id },
      data: {
        clicks: {
          increment: 1
        }
      }
    })

    return {
      success: true,
      contentId: updatedLink.contentId,
      platform: updatedLink.platform
    }
  } catch (error) {
    console.error('Error tracking affiliate click:', error)
    throw new Error(`Failed to track affiliate click: ${error.message}`)
  }
}

// Track affiliate purchase
export async function trackAffiliatePurchase(
  affiliateCode: string,
  purchaseAmount: number,
  commissionRate: number = 0.1 // Default 10% commission
) {
  try {
    // Find affiliate link by code
    const affiliateLink = await prisma.affiliateLink.findFirst({
      where: {
        affiliateUrl: {
          endsWith: affiliateCode
        }
      },
      include: {
        content: {
          include: {
            creator: true
          }
        }
      }
    })

    if (!affiliateLink) {
      throw new Error('Affiliate link not found')
    }

    // Calculate commission
    const commission = purchaseAmount * commissionRate

    // Update affiliate link stats
    const updatedLink = await prisma.affiliateLink.update({
      where: { id: affiliateLink.id },
      data: {
        purchases: {
          increment: 1
        },
        revenue: {
          increment: purchaseAmount
        }
      }
    })

    // Update creator's commission earned
    if (affiliateLink.content.creatorId) {
      await prisma.content.update({
        where: { id: affiliateLink.contentId },
        data: {
          commissionEarned: {
            increment: commission
          }
        }
      })
    }

    return {
      success: true,
      contentId: updatedLink.contentId,
      commission,
      purchaseAmount
    }
  } catch (error) {
    console.error('Error tracking affiliate purchase:', error)
    throw new Error(`Failed to track affiliate purchase: ${error.message}`)
  }
}

// Get affiliate link analytics
export async function getAffiliateAnalytics(contentId: string) {
  try {
    const affiliateLinks = await prisma.affiliateLink.findMany({
      where: { contentId },
      select: {
        id: true,
        platform: true,
        affiliateUrl: true,
        clicks: true,
        purchases: true,
        revenue: true,
        createdAt: true
      }
    })

    // Calculate totals
    const totalClicks = affiliateLinks.reduce((sum, link) => sum + link.clicks, 0)
    const totalPurchases = affiliateLinks.reduce((sum, link) => sum + link.purchases, 0)
    const totalRevenue = affiliateLinks.reduce((sum, link) => sum + link.revenue, 0)

    return {
      success: true,
      links: affiliateLinks,
      totals: {
        clicks: totalClicks,
        purchases: totalPurchases,
        revenue: totalRevenue
      }
    }
  } catch (error) {
    console.error('Error fetching affiliate analytics:', error)
    throw new Error(`Failed to fetch affiliate analytics: ${error.message}`)
  }
}

// Generate affiliate links for all approved content
export async function generateAffiliateLinksForContent() {
  try {
    // Find all approved content without affiliate links
    const contents = await prisma.content.findMany({
      where: {
        status: 'APPROVED',
        affiliateLink: null
      }
    })

    const results = []
    for (const content of contents) {
      try {
        // Generate affiliate links for each major platform
        const platforms = ['instagram', 'facebook', 'tiktok', 'youtube']
        const links = []
        
        for (const platform of platforms) {
          const result = await generateAffiliateLink(content.id, platform)
          links.push(result.affiliateLink)
        }
        
        results.push({
          contentId: content.id,
          success: true,
          links
        })
      } catch (error) {
        results.push({
          contentId: content.id,
          success: false,
          error: error.message
        })
      }
    }

    return {
      success: true,
      results
    }
  } catch (error) {
    console.error('Error generating affiliate links for content:', error)
    throw new Error(`Failed to generate affiliate links: ${error.message}`)
  }
}
