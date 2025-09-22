import { getCurrentUser } from '@/lib/user'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import TextGenerationTool from '@/app/components/ai-tools/text-generation-tool'
import ImageGenerationTool from '@/app/components/ai-tools/image-generation-tool'
import CaptionGenerationTool from '@/app/components/ai-tools/caption-generation-tool'
import ContentIdeasGenerator from '@/app/components/ai-tools/content-ideas-generator'

export default async function AIToolsPage() {
  const user = await getCurrentUser()

  if (!user) {
    return <div>Error loading user data</div>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Welcome, {user.username}!</CardTitle>
            <CardDescription>
              AI Content Creator
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>You are logged in as {user.email}</p>
          </CardContent>
        </Card>

        {user.subscription && (
          <Card>
            <CardHeader>
              <CardTitle>AI Credits</CardTitle>
              <CardDescription>
                Your remaining credits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">100</p>
              <p className="text-sm text-muted-foreground">Remaining</p>
              <p className="text-sm">Used: 25</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
            <CardDescription>
              Your current plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Tier: {user.subscription?.tier || 'FREE'}</p>
            <p className="text-sm text-muted-foreground">
              {user.subscription?.tier === 'ELITE' 
                ? 'Unlimited AI generation' 
                : 'Limited AI generation'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tools Available</CardTitle>
            <CardDescription>
              Your access level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm space-y-1">
              <li>• Text Generation</li>
              <li>• Image Generation</li>
              <li>• Caption Writing</li>
              <li>• Content Ideas</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TextGenerationTool />
        <ImageGenerationTool />
        <CaptionGenerationTool />
        <ContentIdeasGenerator />
      </div>
    </div>
  )
}
