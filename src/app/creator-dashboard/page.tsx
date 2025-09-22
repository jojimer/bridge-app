import { getCurrentUser } from '@/lib/user'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { UserRole } from '@/generated/prisma'
import ContentForm from '@/components/content/content-form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import CreatorLeaderboard from '@/app/components/leaderboard/creator-leaderboard'
import CreatorAnalyticsDashboard from '@/app/components/analytics/creator-analytics-dashboard'
import { Button } from '@/components/ui/button'

export default async function CreatorDashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return <div>Error loading user data</div>
  }

  if (user.role !== UserRole.CREATOR) {
    return <div>Access denied. This page is for content creators only.</div>
  }

  // Get current contest week (same logic as in the API)
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const startOfYear = new Date(year, 0, 1)
  const days = Math.floor((currentDate.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
  const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7)
  const contestWeek = `${year}-W${weekNumber}`

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Welcome, {user.username}!</CardTitle>
            <CardDescription>
              Content Creator Dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>You are logged in as {user.email}</p>
          </CardContent>
        </Card>

        {user.subscription && (
          <Card>
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
              <CardDescription>
                Your current plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Tier: {user.subscription.tier}</p>
              <p>Submissions Left: {Math.max(0, user.subscription.maxSubmissions - user.contentSubmissions.filter(c => c.contestWeek === contestWeek).length)}/{user.subscription.maxSubmissions}</p>
              <p>AI Credits: {user.subscription.aiCredits}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Weekly Contest</CardTitle>
            <CardDescription>
              Current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Status: Open</p>
            <p>Submissions: {user.contentSubmissions.filter(c => c.contestWeek === contestWeek).length}</p>
            <p className="text-sm text-muted-foreground">Week: {contestWeek}</p>
          </Card>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leaderboard</CardTitle>
            <CardDescription>See how you rank against other creators</CardDescription>
          </CardHeader>
          <CardContent>
            <CreatorLeaderboard />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Earnings</CardTitle>
            <CardDescription>
              Your revenue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(user.contentSubmissions.reduce((total, content) => total + (content.commissionEarned || 0), 0)).toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total earned</p>
          </CardContent>
        </Card>

      <Tabs defaultValue="submit" className="w-full">
        <TabsList>
          <TabsTrigger value="submit">Submit Content</TabsTrigger>
          <TabsTrigger value="submissions">My Submissions</TabsTrigger>
          <TabsTrigger value="browse">Browse Products</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>
        <TabsContent value="submit">
          <TabsTrigger value="browse">Browse Products</TabsTrigger>
        </TabsList>
        <TabsContent value="submit">
          <Card>
            <CardHeader>
              <CardTitle>Create New Content</CardTitle>
              <CardDescription>
                Submit content for the weekly contest
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ContentForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="submissions">
          <Card>
            <CardHeader>
              <CardTitle>My Submissions</CardTitle>
              <CardDescription>
                Your contest submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user.contentSubmissions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">You haven't submitted any content yet.</p>
                  <p className="text-gray-500 mt-2">Create your first submission to participate in the contest!</p>
                </div>
              ) : (
                <div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {user.contentSubmissions.map((content) => (
                      <Card key={content.id}>
                        <CardHeader>
                          <CardTitle className="text-lg">{content.title}</CardTitle>
                          <CardDescription>
                            {content.contentType} • {new Date(content.createdAt).toLocaleDateString()}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-between items-center">
                            <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 capitalize">
                              {content.status.toLowerCase()}
                            </span>
                            {content.isWinner && (
                              <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                                Winner
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                            {content.description}
                          </p>
                          {content.contentUrl && (
                            <div className="mt-2">
                              <Link 
                                href={content.contentUrl} 
                                target="_blank"
                                className="text-sm text-blue-600 hover:underline"
                              >
                                View Content
                            </Link>
                          </div>
                        )}
                        {content.feedback && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-md">
                            <h4 className="text-sm font-medium text-blue-800">Feedback</h4>
                            <p className="text-sm text-blue-700 mt-1">
                              {content.feedback}
                            </p>
                          </div>
                            </Link>
                          </div>
                        )}
                        {content.feedback && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-md">
                            <h4 className="text-sm font-medium text-blue-800">Feedback</h4>
                            <p className="text-sm text-blue-700 mt-1">
                              {content.feedback}
                            </p>
                          </div>
                        )}
                        
                        
                      </CardContent>
                    </Card>
                  ))
                  </div>
                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-4">Recent Winners</h3>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {user.contentSubmissions
                        .filter(c => c.isWinner)
                        .slice(0, 3)
                        .map((content) => (
                          <Card key={content.id}>
                            <CardHeader>
                              <CardTitle className="text-lg">{content.title}</CardTitle>
                              <CardDescription>
                                {content.contentType} • {new Date(content.createdAt).toLocaleDateString()}
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              <p className="text-sm text-gray-500 line-clamp-2">
                                {content.description}
                              </p>
                              <div className="mt-2 flex justify-between items-center">
                                <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                                  Winner
                                </span>
                                {content.contentUrl && (
                                  <Link 
                                    href={content.contentUrl} 
                                    target="_blank"
                                    className="text-sm text-blue-600 hover:underline"
                                  >
                                    View
                                  </Link>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      }
                      {user.contentSubmissions.filter(c => c.isWinner).length === 0 && (
                        <div className="col-span-full text-center py-4">
                          <p className="text-gray-500">No winners yet. Be the first to win this week!</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="browse">
          <Card>
            <CardHeader>
              <CardTitle>Browse Products</CardTitle>
              <CardDescription>
                Find products to create content for
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">Use the product browser to find products to promote.</p>
                <Button className="mt-4" asChild>
                  <Link href="/products">Browse Products</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Dashboard</CardTitle>
              <CardDescription>
                Track your performance and earnings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreatorAnalyticsDashboard />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
