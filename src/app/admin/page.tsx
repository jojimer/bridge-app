import { getCurrentUser } from '@/lib/user'
import AdminDashboardClient from './components/admin-dashboard-client'

export default async function AdminDashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return <div>Error loading user data</div>
  }

  // Get current contest week (same logic as in the API)
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const startOfYear = new Date(year, 0, 1)
  const days = Math.floor((currentDate.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
  const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7)
  const contestWeek = `${year}-W${weekNumber}`

  // Initial data for the client component
  const initialData = {
    currentContestWeek: contestWeek,
    submissions: [],
    pagination: {
      page: 1,
      totalPages: 1
    }
  }

  return (
    <AdminDashboardClient initialData={initialData} />
  )
}
