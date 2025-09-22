'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { showErrorToast } from '@/lib/toast-utils'
import MetricCard from '@/app/components/analytics/metric-card'

export default function EmailStatsDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEmailStats()
  }, [])

  const fetchEmailStats = async () => {
    try {
      const response = await fetch('/api/email/stats')
      const data = await response.json()
      
      if (response.ok) {
        setStats(data)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch email stats')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch email stats')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Email Marketing Stats</h2>
        <div className="text-center py-8">
          <p>Loading email statistics...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Email Marketing Stats</h2>
        <div className="text-center py-8">
          <p>No email statistics available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Email Marketing Stats</h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Emails"
          value={stats.stats?.total || 0}
          description="All emails sent"
        />
        
        <MetricCard
          title="Sent Emails"
          value={stats.stats?.sent || 0}
          description="Successfully delivered"
        />
        
        <MetricCard
          title="Open Rate"
          value={`${stats.stats?.openRate?.toFixed(1) || 0}%`}
          description="Email open percentage"
        />
        
        <MetricCard
          title="Email Types"
          value={stats.stats?.types?.length || 0}
          description="Different email types"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Type Distribution</CardTitle>
          <CardDescription>
            Breakdown of emails by type
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.stats?.types && stats.stats.types.length > 0 ? (
            <div className="space-y-4">
              {stats.stats.types.map((type: any) => (
                <div key={type.type} className="flex justify-between items-center">
                  <div className="font-medium">{type.type.replace(/_/g, ' ')}</div>
                  <div className="text-right">
                    <div className="font-medium">{type._count}</div>
                    <div className="text-sm text-muted-foreground">
                      {stats.stats?.sent ? ((type._count / stats.stats.sent) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No email type data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
