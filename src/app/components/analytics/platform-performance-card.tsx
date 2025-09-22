'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'

export default function PlatformPerformanceCard({ 
  platform, 
  metrics 
}: { 
  platform: string
  metrics: {
    views: number
    likes: number
    shares: number
    comments: number
    engagementRate: number
    contentCount: number
  }
}) {
  // Get platform color
  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'bg-pink-500'
      case 'facebook': return 'bg-blue-600'
      case 'tiktok': return 'bg-black'
      case 'youtube': return 'bg-red-600'
      default: return 'bg-gray-500'
    }
  }

  // Get platform icon (using emojis for simplicity)
  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return '📷'
      case 'facebook': return '📘'
      case 'tiktok': return '🎵'
      case 'youtube': return '🎬'
      default: return '📱'
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${getPlatformColor(platform)}`}></span>
          {platform}
        </CardTitle>
        <div className="text-2xl">{getPlatformIcon(platform)}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{metrics.contentCount}</div>
        <p className="text-xs text-muted-foreground">posts</p>
        
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Engagement</span>
            <span className="font-medium">{metrics.engagementRate.toFixed(2)}%</span>
          </div>
          <Progress value={metrics.engagementRate} className="h-2" />
        </div>
        
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="text-center">
            <div className="text-lg font-semibold">{metrics.views.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Views</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold">{(metrics.likes + metrics.shares + metrics.comments).toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Engagements</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
