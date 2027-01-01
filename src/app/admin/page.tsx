import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import ValidatePharmacyButton from '@/components/validate-pharmacy-button'

export default async function AdminPage() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'super_admin'].includes(String(user.role).toLowerCase())) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Cette page est réservée aux administrateurs.
        </div>
      </main>
    )
  }

  const [pharmacies, medications, listings, requests, pendingPharmacies] = await Promise.all([
    db.pharmacy.count(),
    db.medication.count(),
    db.stockListing.count(),
    db.request.count(),
    db.pharmacy.findMany({
      where: { verificationStatus: 'pending_verification' },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ])

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Administration</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Pharmacies</p>
          <p className="text-3xl font-bold">{pharmacies}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Médicaments</p>
          <p className="text-3xl font-bold">{medications}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Listings stock</p>
          <p className="text-3xl font-bold">{listings}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Demandes</p>
          <p className="text-3xl font-bold">{requests}</p>
        </div>
      </div>
      {pendingPharmacies.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold mb-4">Pharmacies en attente de validation</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingPharmacies.map((p) => (
              <div key={p.id} className="bg-white rounded-xl shadow-sm border p-4">
                <h3 className="font-medium text-slate-800">{p.name}</h3>
                <p className="text-sm text-slate-600">{p.address}, {p.commune}</p>
                <p className="text-sm text-slate-500 mt-1">{p.phone}</p>
                <div className="mt-3 flex gap-2">
                  <ValidatePharmacyButton
                    pharmacyId={p.id}
                    action="active"
                    label="Valider"
                  />
                  <ValidatePharmacyButton
                    pharmacyId={p.id}
                    action="suspended"
                    label="Refuser"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="/admin/medications"
          className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700"
        >
          📋 Catalogue des médicaments
        </a>
        <a
          href="/pharmacies"
          className="bg-slate-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
        >
          🏪 Pharmacies
        </a>
      </div>

      <p className="mt-6 text-slate-500">
        Espace d’administration MVP : statistiques basiques. Modération, gestion des abonnements et rapports à compléter.
      </p>
    </main>
  )
}
