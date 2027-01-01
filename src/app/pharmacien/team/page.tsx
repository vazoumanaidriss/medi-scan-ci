import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import TeamForm from '@/components/team-form'
import TeamMembersTable from '@/components/team-members-table'

export default async function PharmacienTeamPage() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return null
  }

  if (!user.pharmacyId) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Aucun établissement lié à votre compte.
        </div>
      </main>
    )
  }

  const members = await db.user.findMany({
    where: { pharmacyId: user.pharmacyId },
    orderBy: [{ role: 'desc' }, { name: 'asc' }],
    select: {
      id: true,
      phone: true,
      name: true,
      role: true,
      createdAt: true,
    },
  })

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Gestion de l'équipe</h1>
          <p className="text-slate-600">
            Sous-comptes pour vos auxiliaires (accès stock uniquement).
          </p>
        </div>
        <a
          href="/pharmacien/dashboard"
          className="text-teal-600 hover:underline text-sm"
        >
          ← Retour au tableau de bord
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 max-w-full overflow-x-hidden">
        <TeamMembersTable members={members.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))} />
      </div>

      {user.role === 'pharmacien' && (
        <div className="bg-white rounded-2xl shadow-sm border p-6 mt-6">
          <h2 className="font-bold text-lg mb-4">Ajouter un auxiliaire</h2>
          {user.role === 'pharmacien' ? (
            <TeamForm />
          ) : (
            <p className="text-sm text-slate-600">
              Seul le pharmacien titulaire peut créer des sous-comptes.
            </p>
          )}
        </div>
      )}
    </main>
  )
}
