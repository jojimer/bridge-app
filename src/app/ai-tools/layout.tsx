import { getCurrentUser } from '@/lib/user'
import { redirect } from 'next/navigation'
import { UserRole } from '@/generated/prisma'
import TextGenerationTool from '@/app/components/ai-tools/text-generation-tool'
import ImageGenerationTool from '@/app/components/ai-tools/image-generation-tool'
import CaptionGenerationTool from '@/app/components/ai-tools/caption-generation-tool'
import ContentIdeasGenerator from '@/app/components/ai-tools/content-ideas-generator'

export default async function AIToolsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  // Only creators can access AI tools
  if (user.role !== UserRole.CREATOR) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              AI Content Studio
            </h1>
            <nav className="flex space-x-4">
              <a href="/creator-dashboard" className="text-gray-500 hover:text-gray-700">
                Dashboard
              </a>
              <a href="/products" className="text-gray-500 hover:text-gray-700">
                Browse Products
              </a>
            </nav>
          </div>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
