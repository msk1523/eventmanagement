'use client'

import { useAuth, withAuth } from '@/lib/auth/AuthContext'
import AdminDashboard from '@/components/admin/AdminDashboard'
import StudentDashboard from '@/components/student/StudentDashboard'

function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {user.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}
    </div>
  )
}

export default withAuth(DashboardPage)