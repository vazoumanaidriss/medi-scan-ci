import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export default async function AdminPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Cette page est réservée aux administrateurs.
        </div>
      </main>
    )
  }

  const [pharmacies, medications, listings, requests] = await Promise.all([
    db.pharmacy.count(),
    db.medication.count(),
    db.stockListing.count(),
    db.request.count(),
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
      <p className="mt-6 text-slate-500">
        Espace d’administration MVP : statistiques basiques. Modération, gestion des abonnements et rapports à compléter.
      </p>
    </main>
  )
}
