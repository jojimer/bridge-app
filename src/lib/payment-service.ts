// Payment service for handling subscriptions and commissions
import prisma from './db'
import { SubscriptionTier } from '@prisma/client'

// In a real implementation, you would integrate with a payment provider like Stripe
// For now, we'll simulate payment processing

// Payment provider simulation
const PAYMENT_PROVIDER = {
  // Simulate charging a customer
  async chargeCustomer(amount: number, customerId: string, description: string) {
    console.log(`Charging $${amount} to customer ${customerId} for ${description}`)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Simulate successful payment
    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      currency: 'usd',
      status: 'succeeded'
    }
  },
  
  // Simulate refunding a customer
  async refundCustomer(transactionId: string, amount: number) {
    console.log(`Refunding $${amount} to transaction ${transactionId}`)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Simulate successful refund
    return {
      success: true,
      refundId: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      transactionId,
      amount,
      status: 'succeeded'
    }
  }
}

// Subscription pricing (in cents)
const SUBSCRIPTION_PRICES: Record<SubscriptionTier, { monthly: number; annual: number }> = {
  FREE: { monthly: 0, annual: 0 },
  PRO: { monthly: 4900, annual: 49000 }, // $49/month or $490/year
  ENTERPRISE: { monthly: 49900, annual: 499000 }, // $499/month or $4990/year
  ELITE: { monthly: 19900, annual: 199000 } // $199/month or $1990/year
}

// Commission rates
const COMMISSION_RATES: Record<SubscriptionTier, number> = {
  FREE: 0.05, // 5%
  PRO: 0.10, // 10%
  ENTERPRISE: 0.15, // 15%
  ELITE: 0.20 // 20%
}

// Process subscription payment
export async function processSubscriptionPayment(userId: string, tier: SubscriptionTier, billingPeriod: 'monthly' | 'annual' = 'monthly') {
  try {
    // Get user and subscription details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true }
    })
    
    if (!user) {
      throw new Error('User not found')
    }
    
    if (!user.subscription) {
      throw new Error('User subscription not found')
    }
    
    // Calculate amount
    const amount = billingPeriod === 'annual' 
      ? SUBSCRIPTION_PRICES[tier].annual 
      : SUBSCRIPTION_PRICES[tier].monthly
    
    if (amount === 0) {
      throw new Error('Cannot charge $0')
    }
    
    // Charge the customer (in real implementation, use actual payment provider)
    const paymentResult = await PAYMENT_PROVIDER.chargeCustomer(
      amount,
      userId, // In real implementation, use actual customer ID from payment provider
      `${tier} subscription (${billingPeriod})`
    )
    
    if (!paymentResult.success) {
      throw new Error('Payment failed')
    }
    
    // Update subscription with payment details
    const updatedSubscription = await prisma.subscription.update({
      where: { id: user.subscription.id },
      data: {
        tier,
        startDate: new Date(),
        endDate: billingPeriod === 'annual' 
          ? new Date(new Date().setFullYear(new Date().getFullYear() + 1))
          : new Date(new Date().setMonth(new Date().getMonth() + 1)),
        isActive: true
      }
    })
    
    // Create payment record
    await prisma.payment.create({
      data: {
        userId,
        amount,
        currency: 'usd',
        transactionId: paymentResult.transactionId,
        status: 'COMPLETED',
        description: `${tier} subscription (${billingPeriod})`,
        subscriptionId: updatedSubscription.id
      }
    })
    
    return {
      success: true,
      subscription: updatedSubscription,
      payment: paymentResult
    }
  } catch (error) {
    console.error('Subscription payment error:', error)
    throw new Error(`Failed to process subscription payment: ${error.message}`)
  }
}

// Process commission payment to creator
export async function processCommissionPayment(contentId: string) {
  try {
    // Get content and creator details
    const content = await prisma.content.findUnique({
      where: { id: contentId },
      include: {
        creator: {
          include: {
            subscription: true
          }
        },
        product: {
          include: {
            business: true
          }
        }
      }
    })
    
    if (!content) {
      throw new Error('Content not found')
    }
    
    if (!content.commissionEarned || content.commissionEarned <= 0) {
      throw new Error('No commission to pay')
    }
    
    if (!content.creator) {
      throw new Error('Creator not found')
    }
    
    // Determine commission rate based on creator's subscription tier
    const commissionRate = content.creator.subscription 
      ? COMMISSION_RATES[content.creator.subscription.tier] 
      : COMMISSION_RATES.FREE
    
    // Calculate final commission (taking into account platform fee)
    const finalCommission = content.commissionEarned * commissionRate
    const platformFee = content.commissionEarned - finalCommission
    
    if (finalCommission <= 0) {
      throw new Error('Commission amount is too low')
    }
    
    // In a real implementation, you would transfer money to the creator's account
    // For now, we'll just simulate the transfer
    
    console.log(`Paying $${finalCommission.toFixed(2)} commission to creator ${content.creator.id}`)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Create commission payment record
    const commissionPayment = await prisma.commissionPayment.create({
      data: {
        creatorId: content.creator.id,
        contentId,
        amount: finalCommission,
        currency: 'usd',
        status: 'PAID',
        platformFee
      }
    })
    
    return {
      success: true,
      commissionPayment
    }
  } catch (error) {
    console.error('Commission payment error:', error)
    throw new Error(`Failed to process commission payment: ${error.message}`)
  }
}

// Refund a payment
export async function refundPayment(paymentId: string) {
  try {
    // Get payment details
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId }
    })
    
    if (!payment) {
      throw new Error('Payment not found')
    }
    
    if (payment.status === 'REFUNDED') {
      throw new Error('Payment already refunded')
    }
    
    // Refund the customer (in real implementation, use actual payment provider)
    const refundResult = await PAYMENT_PROVIDER.refundCustomer(
      payment.transactionId,
      payment.amount
    )
    
    if (!refundResult.success) {
      throw new Error('Refund failed')
    }
    
    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: 'REFUNDED',
        refundedAt: new Date()
      }
    })
    
    return {
      success: true,
      payment: updatedPayment,
      refund: refundResult
    }
  } catch (error) {
    console.error('Refund payment error:', error)
    throw new Error(`Failed to refund payment: ${error.message}`)
  }
}

// Get user's payment history
export async function getUserPaymentHistory(userId: string) {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20 // Limit to last 20 payments
    })
    
    const commissions = await prisma.commissionPayment.findMany({
      where: { creatorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 20 // Limit to last 20 commissions
    })
    
    return {
      success: true,
      payments,
      commissions
    }
  } catch (error) {
    console.error('Get payment history error:', error)
    throw new Error(`Failed to get payment history: ${error.message}`)
  }
}

// Get platform revenue summary
export async function getPlatformRevenueSummary() {
  try {
    // Get total subscription revenue
    const subscriptionPayments = await prisma.payment.findMany({
      where: { status: 'COMPLETED' },
      select: { amount: true, createdAt: true }
    })
    
    const totalSubscriptionRevenue = subscriptionPayments.reduce((sum, payment) => sum + payment.amount, 0)
    
    // Get total commission fees collected
    const commissionPayments = await prisma.commissionPayment.findMany({
      select: { platformFee: true, createdAt: true }
    })
    
    const totalCommissionFees = commissionPayments.reduce((sum, payment) => sum + payment.platformFee, 0)
    
    // Calculate revenue for current month
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    const monthlySubscriptionRevenue = subscriptionPayments
      .filter(p => p.createdAt >= startOfMonth)
      .reduce((sum, payment) => sum + payment.amount, 0)
    
    const monthlyCommissionFees = commissionPayments
      .filter(p => p.createdAt >= startOfMonth)
      .reduce((sum, payment) => sum + payment.platformFee, 0)
    
    return {
      success: true,
      totalSubscriptionRevenue,
      totalCommissionFees,
      monthlySubscriptionRevenue,
      monthlyCommissionFees,
      totalRevenue: totalSubscriptionRevenue + totalCommissionFees,
      monthlyRevenue: monthlySubscriptionRevenue + monthlyCommissionFees
    }
  } catch (error) {
    console.error('Get platform revenue summary error:', error)
    throw new Error(`Failed to get platform revenue summary: ${error.message}`)
  }
}
