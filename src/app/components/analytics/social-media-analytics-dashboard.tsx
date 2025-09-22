'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { showErrorToast } from '@/lib/toast-utils'
import PlatformPerformanceCard from '@/app/components/analytics/platform-performance-card'
import SimpleBarChart from '@/app/components/analytics/simple-bar-chart'
import MetricCard from '@/app/components/analytics/metric-card'

export default function SocialMediaAnalyticsDashboard() {
  const [selectedContent, setSelectedContent] = useState<string | null>(null)
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<number>(30)
  const [analytics, setAnalytics] = useState<any>(null)
  const [timeSeries, setTimeSeries] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
    fetchTimeSeries()
  }, [selectedContent, selectedPlatform, timeRange])

  const fetchAnalytics = async () => {
    try {
      let url = '/api/social-analytics/creator'
      
      if (selectedContent) {
        url = `/api/social-analytics/content?contentId=${selectedContent}`
      }
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (response.ok) {
        setAnalytics(data)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch social analytics')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch social analytics')
    }
  }

  const fetchTimeSeries = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        metric: 'engagement',
        days: timeRange.toString()
      })
      
      if (selectedContent) {
        params.append('contentId', selectedContent)
      }
      
      if (selectedPlatform) {
        params.append('platform', selectedPlatform)
      }
      
      const response = await fetch(`/api/social-analytics/time-series?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setTimeSeries(data)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch time series data')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch time series data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <h2 className="text-2xl font-bold">Social Media Analytics</h2>
          <div className="flex gap-2">
            <Select value={timeRange.toString()} onValueChange={(value) => setTimeRange(parseInt(value))}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="text-center py-8">
          <p>Loading social media analytics...</p>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <h2 className="text-2xl font-bold">Social Media Analytics</h2>
          <div className="flex gap-2">
            <Select value={timeRange.toString()} onValueChange={(value) => setTimeRange(parseInt(value))}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="text-center py-8">
          <p>No social media analytics data available.</p>
        </div>
      </div>
    )
  }

  // Prepare chart data
  const chartData = timeSeries?.data?.map((item: any) => ({
    name: item.date,
    value: item.engagement
  })) || []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-2xl font-bold">Social Media Analytics</h2>
        <div className="flex gap-2">
          <Select value={timeRange.toString()} onValueChange={(value) => setTimeRange(parseInt(value))}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Posts"
          value={analytics.platforms?.reduce((sum: number, p: any) => sum + p._count, 0) || 0}
          description="Across all platforms"
        />
        
        <MetricCard
          title="Total Engagement"
          value={analytics.totals?.likes + analytics.totals?.shares + analytics.totals?.comments || 0}
          description="Likes, shares, comments"
        />
        
        <MetricCard
          title="Total Views"
          value={analytics.totals?.views?.toLocaleString() || 0}
          description="Content views"
        />
        
        <MetricCard
          title="Avg Engagement Rate"
          value={`${analytics.totals?.avgEngagementRate || 0}%`}
          description="Average across platforms"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {analytics.platforms?.map((platform: any) => (
          <PlatformPerformanceCard
            key={platform.platform}
            platform={platform.platform}
            metrics={{
              views: platform._sum.views || 0,
              likes: platform._sum.likes || 0,
              shares: platform._sum.shares || 0,
              comments: platform._sum.comments || 0,
              engagementRate: platform._avg?.engagementRate || 0,
              contentCount: platform._count
            }}
          />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Engagement Over Time</CardTitle>
          <CardDescription>
            Social media engagement trend
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <SimpleBarChart 
              data={chartData} 
              title="Engagement" 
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
