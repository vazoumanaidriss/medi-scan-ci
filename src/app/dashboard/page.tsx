import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin')
  if (user.role === 'pharmacien') redirect('/pharmacien/dashboard')
  if (user.role === 'admin' || user.role === 'super_admin') redirect('/admin')
  redirect('/')
}
