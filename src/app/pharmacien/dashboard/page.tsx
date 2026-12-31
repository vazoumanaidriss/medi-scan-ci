import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { PharmacyCard } from '@/components/pharmacy-card'

export default async function PharmacienDashboard() {
  const user = await getCurrentUser()

  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return null // middleware gère la redirection
  }

  let pharmacy: { listings: { id: string; medicationId: string; quantityStatus: string; priceFcfa: number | null; lastUpdated: Date; medication: { name: string; dosage: string } }[] } | null = null
  let listings: { id: string; medicationId: string; quantityStatus: string; priceFcfa: number | null; lastUpdated: Date; medication: { name: string; dosage: string } }[] = []

  if (user.pharmacyId) {
    pharmacy = await db.pharmacy.findUnique({
      where: { id: user.pharmacyId },
      include: {
        listings: {
          include: { medication: true },
          orderBy: { lastUpdated: 'desc' },
        },
      },
    })
    listings = pharmacy?.listings ?? []
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Espace pharmacien</h1>
          <p className="text-slate-600">
            Gérez votre stock, vos prix et votre statut de garde.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/pharmacien/stock" className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700">
            Mettre à jour le stock
          </a>
          <form
            action="/api/auth/signout"
            method="POST"
            onSubmit={(e) => {
              e.preventDefault()
              fetch('/api/auth/signout', { method: 'POST' }).then(() => {
                window.location.href = '/'
              })
            }}
            className="inline"
          >
            <button type="submit" className="text-slate-600 text-sm hover:underline">
              Déconnexion
            </button>
          </form>
        </div>
      </div>

      {user.role === 'patient' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-amber-800">
            Votre compte n’est pas lié à une pharmacie. Contactez l’administration pour demander l’accès pharmacien.
          </p>
        </div>
      )}

      {!pharmacy && user.role !== 'patient' && (
        <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
          <h2 className="font-bold text-lg mb-2">Aucune pharmacie liée</h2>
          <p className="text-slate-600">
            Aucun établissement n’est associé à votre compte pour le moment.
          </p>
        </div>
      )}

      {pharmacy && (
        <section className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border p-5">
            <h2 className="font-bold text-lg mb-3">Votre pharmacie</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Nom</span>
                <span className="font-medium">{pharmacy.name}</span>
              </div>
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Commune</span>
                <span className="font-medium">{pharmacy.commune}</span>{' · '}
                {pharmacy.quartier}
              </div>
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Statut</span>
                <span className={`font-medium ${
                  pharmacy.isGarde ? 'text-amber-700' : 'text-teal-700'
                }`}>
                  {pharmacy.isGarde ? '🕒 De garde' : 'Ouverte'}
                </span>
              </div>
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Téléphone</span>
                <span className="font-medium">{pharmacy.phone || '—'}</span>
              </div>
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Abonnement</span>
                <span className="font-medium">{pharmacy.subscriptionPlan}</span>
              </div>
              <div className="border rounded-xl p-3">
                <span className="text-slate-500 block text-xs uppercase">Dernière mise à jour</span>
                <span className="font-medium">
                  {pharmacy.updatedAt.toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border p-5">
            <h2 className="font-bold text-lg mb-3">Stock en cours ({listings.length})</h2>
            {listings.length === 0 ? (
              <p className="text-slate-500 text-center py-8">
                Aucun produit référencé. Commencez par ajouter votre stock.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-left text-slate-500 border-b">
                      <th className="pb-3">Médicament</th>
                      <th className="pb-3">Statut</th>
                      <th className="pb-3 text-right">Prix (FCFA)</th>
                      <th className="pb-3">Mise à jour</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {listings.map((l) => (
                      <tr key={l.id} className="text-slate-700">
                        <td className="py-3 font-medium">{l.medication.name} {l.medication.dosage}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              l.quantityStatus === 'en_stock'
                                ? 'bg-teal-100 text-teal-700'
                                : l.quantityStatus === 'rupture'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {l.quantityStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 text-right font-medium">
                          {l.priceFcfa ? l.priceFcfa.toLocaleString('fr-FR') : '—'}
                        </td>
                        <td className="py-3 text-xs text-slate-500">
                          {new Date(l.lastUpdated).toLocaleString('fr-FR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  )
}
