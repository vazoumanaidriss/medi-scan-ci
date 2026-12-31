import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export default async function PharmacienAnalytics() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return null
  }

  const pharmacyId = user.pharmacyId
  if (!pharmacyId) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Aucun établissement lié à votre compte.
        </div>
      </main>
    )
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [searchCount, callCount, whatsappCount, mapsCount, allEvents] = await Promise.all([
    db.analyticsEvent.count({ where: { pharmacyId, eventType: 'search', createdAt: { gte: sevenDaysAgo } } }),
    db.analyticsEvent.count({ where: { pharmacyId, eventType: 'call', createdAt: { gte: sevenDaysAgo } } }),
    db.analyticsEvent.count({ where: { pharmacyId, eventType: 'whatsapp', createdAt: { gte: sevenDaysAgo } } }),
    db.analyticsEvent.count({ where: { pharmacyId, eventType: 'maps', createdAt: { gte: sevenDaysAgo } } }),
    db.analyticsEvent.findMany({
      where: { pharmacyId, eventType: 'search', createdAt: { gte: sevenDaysAgo } },
      select: { medication: true },
    }),
  ])

  // Top recherches manquées : médicaments recherchés dans la commune mais non en stock
  const pharmacy = await db.pharmacy.findUnique({ where: { id: pharmacyId } })
  const pharmacyListings = await db.stockListing.findMany({
    where: { pharmacyId },
    select: { medicationId: true },
  })
  const inStockMedicationIds = new Set(pharmacyListings.map((l) => l.medicationId))

  const allMedications = await db.medication.findMany({
    select: { id: true, name: true },
  })
  const medByName = new Map(allMedications.map((m) => [m.name.toLowerCase(), m]))

  const missingCounts = new Map<string, number>()
  for (const ev of allEvents) {
    if (ev.medication) {
      const med = medByName.get(ev.medication.toLowerCase())
      if (med && !inStockMedicationIds.has(med.id)) {
        missingCounts.set(med.name, (missingCounts.get(med.name) ?? 0) + 1)
      }
    }
  }
  const topMissing = Array.from(missingCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-2">
        <a href="/pharmacien/dashboard" className="text-teal-600 hover:underline">
          ← Retour au tableau de bord
        </a>
      </div>

      <h1 className="text-2xl font-bold">Tableau de bord analytique</h1>
      <p className="text-slate-600">
        Données des 7 derniers jours pour <b>{pharmacy?.name}</b>.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Apparitions recherche</p>
          <p className="text-3xl font-bold">{searchCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Clics Appeler</p>
          <p className="text-3xl font-bold">{callCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Clics WhatsApp</p>
          <p className="text-3xl font-bold">{whatsappCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          <p className="text-slate-500 text-sm">Clics Itinéraire</p>
          <p className="text-3xl font-bold">{mapsCount}</p>
        </div>
      </div>

      <section className="bg-white rounded-2xl shadow-sm border p-5">
        <h2 className="font-bold text-lg mb-3">
          Top des recherches manquées (médicaments non en stock)
        </h2>
        {topMissing.length === 0 ? (
          <p className="text-slate-500 text-sm">
            Aucune recherche manquée pour le moment. Votre stock couvre bien les demandes !
          </p>
        ) : (
          <ul className="space-y-2">
            {topMissing.map(([name, count]) => (
              <li key={name} className="flex items-center justify-between py-2 border-b last:border-b-0">
                <span className="text-slate-800 font-medium">{name}</span>
                <span className="text-sm text-slate-500">
                  {count} recherche{count > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
