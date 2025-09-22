'use client'

import { ContentStatus, UserRole } from '@/generated/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { ContentStatus } from '@/generated/prisma'
import { showSuccessToast, showErrorToast } from '@/lib/toast-utils'
import WinnerSelectionModal from './winner-selection-modal'

import { SOCIAL_MEDIA_CONFIG, SocialPlatform } from '@/lib/social-media-config'
import AdminAnalyticsDashboard from '@/app/components/analytics/admin-analytics-dashboard'

export default function AdminDashboardClient({ initialData }: { initialData: any }) {

export default function AdminDashboardClient({ initialData }: { initialData: any }) {
  const [isWinnerModalOpen, setIsWinnerModalOpen] = useState(false)
  const [submissions, setSubmissions] = useState(initialData.submissions || [])
  const [pagination, setPagination] = useState(initialData.pagination || { page: 1, totalPages: 1 })
  const [selectedWeek, setSelectedWeek] = useState(initialData.currentContestWeek || '')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [loading, setLoading] = useState(false)

  // Fetch contest submissions
  const fetchSubmissions = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      })
      
      if (selectedWeek) params.append('contestWeek', selectedWeek)
      if (selectedStatus) params.append('status', selectedStatus)
      
      const response = await fetch(`/api/admin/contest-submissions?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setSubmissions(data.submissions)
        setPagination(data.pagination)
      } else {
        showErrorToast('Error', data.error || 'Failed to fetch submissions')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to fetch submissions')
    } finally {
      setLoading(false)
    })
  }

  // Generate affiliate link
  const generateAffiliateLink = async (contentId: string, platform: string) => {
    try {
      const response = await fetch('/api/affiliate/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contentId,
          platform
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccessToast('Success', `Affiliate link generated for ${platform}`)
        // Refresh submissions
        fetchSubmissions()
      } else {
        showErrorToast('Error', data.error || 'Failed to generate affiliate link')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to generate affiliate link')
    }
  }

  // Handle generate affiliate links
  const handleGenerateAffiliateLinks = async (contentId: string) => {
    // Generate links for all major platforms
    const platforms = ['instagram', 'facebook', 'tiktok', 'youtube']
    for (const platform of platforms) {
      await generateAffiliateLink(contentId, platform)
    }
  }

  // Schedule content for posting
  const scheduleContent = async (contentId: string, platform: string, scheduledTime: Date) => {
    try {
      const response = await fetch('/api/admin/schedule-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contentId,
          platform,
          scheduledTime
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccessToast('Success', data.message)
        // Refresh submissions
        fetchSubmissions()
      } else {
        showErrorToast('Error', data.error || 'Failed to schedule content')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to schedule content')
    }
  }

  // Handle schedule post
  const handleSchedulePost = async (contentId: string) => {
    // In a real app, this would open a modal to select platform and time
    // For now, we'll schedule for 1 hour from now on Instagram
    const scheduledTime = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
    
    await scheduleContent(contentId, 'instagram', scheduledTime)
  }

  // Get platform icon
  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return '📷'
      case 'facebook': return '📘'
      case 'tiktok': return '🎵'
      case 'youtube': return '🎬'
      default: return '📱'
    }
  }

  // Update content status
  const updateContentStatus = async (contentId: string, status: ContentStatus, feedback?: string) => {
    try {
      const response = await fetch('/api/admin/content-status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ contentId, status, feedback })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        showSuccessToast('Success', 'Content status updated successfully')
        // Refresh submissions
        fetchSubmissions()
      } else {
        showErrorToast('Error', data.error || 'Failed to update content status')
      }
    } catch (error) {
      showErrorToast('Error', 'Failed to update content status')
    }
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchSubmissions(newPage)
    }
  }

  // Handle winners selected
  const handleWinnersSelected = () => {
    // Refresh data or show notification
    showSuccessToast('Success', 'Winners have been selected and notified')
    // Refresh submissions
    fetchSubmissions()
  }

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Overview</CardTitle>
            <CardDescription>
              Current contest week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{selectedWeek}</p>
            <p className="text-sm text-muted-foreground">Current contest</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Submissions</CardTitle>
            <CardDescription>
              This week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{submissions.length}</p>
            <p className="text-sm text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
        <Card>
          <CardHeader>
            <CardTitle>Active Products</CardTitle>
            <CardDescription>
              Available for promotion
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-muted-foreground">No data yet</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Creators</CardTitle>
            <CardDescription>
              Leaderboard of top performers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-muted-foreground">No data yet</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Reviews</CardTitle>
            <CardDescription>
              Content awaiting approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {submissions.filter((s: any) => s.status === 'SUBMITTED').length}
            </p>
            <p className="text-sm text-muted-foreground">Need review</p>
          </CardContent>
        </Card>

      <Tabs defaultValue="contest" className="w-full">
        <TabsList>
          <TabsTrigger value="contest">Current Contest</TabsTrigger>
          <TabsTrigger value="winners">Select Winners</TabsTrigger>
          <TabsTrigger value="products">Manage Products</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>
        <TabsContent value="contest">
          <TabsTrigger value="products">Manage Products</TabsTrigger>
        </TabsList>
        <TabsContent value="contest">
          <Card>
            <CardHeader>
              <CardTitle>Current Contest Submissions</CardTitle>
              <CardDescription>
                Review and manage contest entries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 mb-4">
                <Select value={selectedWeek} onValueChange={setSelectedWeek}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select week" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={selectedWeek}>{selectedWeek}</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="SUBMITTED">Submitted</SelectItem>
                    <SelectItem value="IN_REVIEW">In Review</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                    <SelectItem value="PUBLISHED">Published</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button onClick={() => fetchSubmissions(1)}>Filter</Button>
              </div>
              
              {loading ? (
                <div className="text-center py-8">
                  <p>Loading submissions...</p>
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No contest submissions found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Creator</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {submissions.map((submission: any) => (
                        <TableRow key={submission.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{submission.creator.username}</div>
                              <div className="text-sm text-muted-foreground">
                                {submission.creator.skillLevel}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{submission.title}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{submission.contentType}</Badge>
                          </TableCell>
                          <TableCell>
                            {submission.product ? (
                              <div>
                                <div>{submission.product.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {submission.product.business}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">No product</span>
                            )}
                          </TableCell>
                          <TableCell>{formatDate(submission.createdAt)}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={
                                submission.status === 'APPROVED' ? 'default' :
                                submission.status === 'REJECTED' ? 'destructive' :
                                'secondary'
                              }
                            >
                              {submission.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              {submission.status === 'SUBMITTED' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="default"
                                    onClick={() => updateContentStatus(submission.id, ContentStatus.APPROVED)}
                                  >
                                    Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => updateContentStatus(submission.id, ContentStatus.IN_REVIEW)}
                                  >
                                    Review
                                  </Button>
                                </>
                              )}
                              {submission.status === 'IN_REVIEW' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="default"
                                    onClick={() => updateContentStatus(submission.id, ContentStatus.APPROVED)}
                                  >
                                    Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => updateContentStatus(submission.id, ContentStatus.REJECTED)}
                                  >
                                    Reject
                                  </Button>
                                </>
                              )}
                              {submission.status === 'APPROVED' && (
                                <Button 
                                  size="sm" 
                                  variant="secondary"
                                  onClick={() => updateContentStatus(submission.id, ContentStatus.PUBLISHED)}
                                >
                                  Publish
                                </Button>
                              )}
                              {submission.status === 'APPROVED' && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleSchedulePost(submission.id)}
                                >
                                  Schedule
                                </Button>
                              )}
                              {submission.status === 'APPROVED' && !submission.affiliateLink && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleGenerateAffiliateLinks(submission.id)}
                                >
                                  Generate Links
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {pagination.totalPages > 1 && (
                    <div className="flex justify-between items-center">
                      <Button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-gray-500">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <Button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="winners">
          <Card>
            <CardHeader>
              <CardTitle>Select Contest Winners</CardTitle>
              <CardDescription>
                Choose winners for the current contest
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">Select the best submissions to be featured.</p>
                <Button className="mt-4" onClick={() => setIsWinnerModalOpen(true)}>
                  Select Winners
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle>Manage Products</CardTitle>
              <CardDescription>
                Review and manage product listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">Product management interface coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Platform Analytics</CardTitle>
              <CardDescription>
                Comprehensive platform metrics and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminAnalyticsDashboard />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <WinnerSelectionModal
        open={isWinnerModalOpen}
        onOpenChange={setIsWinnerModalOpen}
        submissions={submissions}
        contestWeek={selectedWeek}
        onWinnersSelected={handleWinnersSelected}
      />
    </div>
  )
}
