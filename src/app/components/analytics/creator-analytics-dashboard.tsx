'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { showErrorToast } from '@/lib/toast-utils'
import MetricCard from '@/app/components/analytics/metric-card'
import SimpleBarChart from '@/app/components/analytics/simple-bar-chart'
import SocialMediaAnalyticsDashboard from '@/app/components/analytics/social-media-analytics-dashboard'

export default function CreatorAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week')
  const [analytics, setAnalytics] = useState<any>(null)
  const [timeSeries, setTimeSeries] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
    fetchTimeSeries()
  }, [timeframe])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/analytics/creator?timeframe=${timeframe}`)
      const data = await response.json()
      
      if (response.ok) {
        setAnalytics(data)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch analytics')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch analytics')
    }
  }

  const fetchTimeSeries = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/time-series?metric=views&timeframe=${timeframe}&scope=user`)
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
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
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
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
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
    value: item.views
  })) || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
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
          title="Total Content"
          value={analytics.content?.total || 0}
          description="Content submissions"
        />
        
        <MetricCard
          title="Published Posts"
          value={analytics.content?.published || 0}
          description="Posts live on social media"
        />
        
        <MetricCard
          title="Total Earnings"
          value={`$${analytics.earnings?.total || 0}`}
          description="Gross earnings"
        />
        
        <MetricCard
          title="Engagement Rate"
          value={`${analytics.engagement?.engagementRate || 0}%`}
          description="Average engagement rate"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Content Performance</CardTitle>
            <CardDescription>
              Your top performing content
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.topContent && analytics.topContent.length > 0 ? (
              <div className="space-y-4">
                {analytics.topContent.map((content: any) => (
                  <div key={content.id} className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{content.title}</div>
                      <div className="text-sm text-muted-foreground">{content.contentType}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{content.likes} likes</div>
                      <div className="text-sm text-muted-foreground">{content.views} views</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No content data available.</p>
            )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Media Performance</CardTitle>
          <CardDescription>
            Detailed social media analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SocialMediaAnalyticsDashboard />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Engagement Metrics</CardTitle>
            <CardDescription>
              Detailed engagement statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Views</span>
                <span className="font-medium">{analytics.engagement?.views?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Likes</span>
                <span className="font-medium">{analytics.engagement?.likes?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shares</span>
                <span className="font-medium">{analytics.engagement?.shares?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Comments</span>
                <span className="font-medium">{analytics.engagement?.comments?.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Saves</span>
                <span className="font-medium">{analytics.engagement?.saves?.toLocaleString() || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Views Over Time</CardTitle>
          <CardDescription>
            Content views trend
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <SimpleBarChart 
              data={chartData} 
              title="Views" 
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
