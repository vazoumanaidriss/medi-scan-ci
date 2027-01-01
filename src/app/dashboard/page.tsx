import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import OnboardingPharmacy from '@/components/onboarding-pharmacy'

export default async function DashboardPage() {
  let user: any = null
  try {
    user = await getCurrentUser()
  } catch {
    user = null
  }

  if (!user) redirect('/auth/signin')

  if (user.role === 'admin' || user.role === 'super_admin') redirect('/admin')

  // Utilisateur sans pharmacie associée → onboarding (plus de redirect vers /)
  if (!user.pharmacyId) return <OnboardingPharmacy />

  // Pharmacie liée (même pending_verification) → espace de gestion
  redirect('/pharmacien/dashboard')
}
