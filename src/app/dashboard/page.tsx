import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import OnboardingPharmacy from '@/components/onboarding-pharmacy'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin')

  if (user.role === 'admin' || user.role === 'super_admin') redirect('/admin')

  // Utilisateur sans pharmacie associée → onboarding (pas de redirect vers /)
  if (!user.pharmacyId) return <OnboardingPharmacy />

  // Pharmacie liée → espace de gestion
  redirect('/pharmacien/dashboard')
}
