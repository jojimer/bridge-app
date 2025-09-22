'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import MetricCard from '@/app/components/analytics/metric-card'
import SimpleBarChart from '@/app/components/analytics/simple-bar-chart'
import SocialMediaAnalyticsDashboard from '@/app/components/analytics/social-media-analytics-dashboard'
import EmailStatsDashboard from '@/app/components/analytics/email-stats-dashboard'
import { showErrorToast, showSuccessToast } from '@/lib/toast-utils'

export default function AdminAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week')
  const [analytics, setAnalytics] = useState<any>(null)
  const [timeSeries, setTimeSeries] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchAnalytics()
    fetchTimeSeries()
  }, [timeframe])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/analytics/platform?timeframe=${timeframe}`)
      const data = await response.json()
      
      if (response.ok) {
        setAnalytics(data)
      } else {
        showErrorToast('Error',data.error || 'Failed to fetch analytics')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch analytics')
    }
  }

  const fetchTimeSeries = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/time-series?metric=content&timeframe=${timeframe}&scope=platform`)
      const data = await response.json()
      
      if (response.ok) {
        setTimeSeries(data)
      } else {
        showErrorToast('Error',data.error || 'Failed to fetch time series data')
      }
    } catch (error) {
      showErrorToast('Error','Failed to fetch time series data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Platform Analytics Dashboard</h2>
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="text-center py-8">
          <p>Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Platform Analytics Dashboard</h2>
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="text-center py-8">
          <p>No analytics data available.</p>
        </div>
      </div>
    )
  }

  // Prepare chart data
  const chartData = timeSeries?.data?.map((item: any) => ({
    name: item.date,
    value: item.content
  })) || []

  // Prepare subscription tier data
  const tierData = analytics.subscriptions?.tiers?.map((tier: any) => ({
    name: tier.tier,
    value: tier._count.tier
  })) || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Platform Analytics Dashboard</h2>
        <Select value={timeframe} onValueChange={setTimeframe}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Daily</SelectItem>
            <SelectItem value="week">Weekly</SelectItem>
            <SelectItem value="month">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Users"
          value={analytics.users?.total?.toLocaleString() || 0}
          description="All registered users"
        />
        
        <MetricCard
          title="Business Owners"
          value={analytics.users?.businesses?.toLocaleString() || 0}
          description="Business accounts"
        />
        
        <MetricCard
          title="Content Creators"
          value={analytics.users?.creators?.toLocaleString() || 0}
          description="Creator accounts"
        />
        
        <MetricCard
          title="Total Revenue"
          value={`$${analytics.revenue?.total?.toLocaleString() || 0}`}
          description="Subscription + commission fees"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Content Statistics</CardTitle>
            <CardDescription>
              Platform content metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Content</span>
                <span className="font-medium">{analytics.content?.total?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">New This Period</span>
                <span className="font-medium">{analytics.content?.new?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Published</span>
                <span className="font-medium">{analytics.content?.published?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Winning Content</span>
                <span className="font-medium">{analytics.content?.winners?.toLocaleString() || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product Statistics</CardTitle>
            <CardDescription>
              Active products on platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Products</span>
                <span className="font-medium">{analytics.products?.total?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Products</span>
                <span className="font-medium">{analytics.products?.active?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. Per Business</span>
                <span className="font-medium">
                  {analytics.users?.businesses ? 
                    (analytics.products?.total / analytics.users?.businesses).toFixed(1) : 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Engagement Metrics</CardTitle>
            <CardDescription>
              Platform engagement statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Views</span>
                <span className="font-medium">{analytics.engagement?.views?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Likes</span>
                <span className="font-medium">{analytics.engagement?.likes?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Shares</span>
                <span className="font-medium">{analytics.engagement?.shares?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. Engagement Rate</span>
                <span className="font-medium">{analytics.engagement?.avgEngagementRate?.toFixed(2) || 0}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscription Distribution</CardTitle>
            <CardDescription>
              User subscription tiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tierData.length > 0 ? (
              <SimpleBarChart 
                data={tierData} 
                title="Subscription Tiers" 
                height={150} 
              />
            ) : (
              <p className="text-muted-foreground text-center py-4">No subscription data available.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Content Growth</CardTitle>
          <CardDescription>
            New content trend
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <SimpleBarChart 
              data={chartData} 
              title="New Content" 
              height={200} 
            />
          ) : (
            <p className="text-muted-foreground text-center py-8">No chart data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
