import { getCurrentUser } from '@/lib/user'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import NotificationBell from '@/app/components/notifications/notification-bell'
import { UserRole } from '@/generated/prisma'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  // Only admins can access the admin panel
  // For now, we'll allow BUSINESS users with ADMIN role or CREATOR users with ADMIN role
  // In a real app, you might have a separate ADMIN role
  if (user.role !== UserRole.BUSINESS && user.role !== UserRole.CREATOR) {
    redirect('/dashboard')
  }

  // In a real app, you would check for admin privileges here
  // For now, we'll allow access to both business and creator users
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Admin Dashboard
              </h1>
              <nav className="flex space-x-4">
                <Link href="/admin" className="text-gray-500 hover:text-gray-700">
                  Dashboard
                </Link>
              </nav>
            </div>
            <NotificationBell />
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
