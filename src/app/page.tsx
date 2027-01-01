import { db } from '@/lib/db'
import { haversineKm } from '@/lib/geo'
import SearchBar from '@/components/search-bar'
import StockAlertForm from '@/components/stock-alert-form'

export default async function Home({
  searchParams,
}: {
  searchParams: {
    q?: string
    commune?: string
    stock?: string
    garde?: string
    lat?: string
    lng?: string
  }
}) {
  const q = (searchParams.q ?? '').trim()
  const commune = searchParams.commune ?? ''
  const onlyStock = searchParams.stock === '1'
  const onlyGarde = searchParams.garde === '1'
  const lat = searchParams.lat ? parseFloat(searchParams.lat) : null
  const lng = searchParams.lng ? parseFloat(searchParams.lng) : null

  // Découpe les termes de recherche (séparés par virgule)
  const searchTerms = q
    ? q.split(',').map((t) => t.trim()).filter(Boolean)
    : []

  // Recherche des médicaments correspondant à chaque terme
  let matchedMedications: any[] = []
  if (searchTerms.length > 0) {
    matchedMedications = await db.medication.findMany({
      where: {
        OR: searchTerms.flatMap((term) => [
          { name: { contains: term, mode: 'insensitive' } },
          { inn: { contains: term, mode: 'insensitive' } },
          { synonyms: { some: { synonym: { contains: term, mode: 'insensitive' } } } },
        ]),
      },
      include: {
        listings: {
          include: { pharmacy: true },
          where: commune
            ? { pharmacy: { commune, verificationStatus: { in: ['active', 'directory'] } } }
            : { pharmacy: { verificationStatus: { in: ['active', 'directory'] } } },
        },
        synonyms: true,
      },
      take: 50,
    })
  }

  // Filtre stock / garde
  let filtered = matchedMedications.map((m) => ({
    ...m,
    listings: m.listings.filter((l: any) => {
      if (onlyStock && l.quantityStatus !== 'en_stock') return false
      if (onlyGarde && !l.pharmacy.isGarde) return false
      return true
    }),
  }))

  // Calcul de distance si géolocalisation
  if (lat && lng) {
    filtered = filtered.map((m) => ({
      ...m,
      listings: m.listings
        .map((l: any) => ({
          ...l,
          distance: l.pharmacy.lat && l.pharmacy.lng
            ? haversineKm(lat, lng, l.pharmacy.lat, l.pharmacy.lng)
            : null,
        }))
        .sort((a: any, b: any) => {
          if (a.distance == null) return 1
          if (b.distance == null) return -1
          return a.distance - b.distance
        }),
    }))
  }

  // Regroupement par pharmacie avec taux de disponibilité
  const pharmacyMap = new Map<string, {
    pharmacy: any
    totalSearched: number
    foundCount: number
    medications: Array<{
      medication: any
      listing: any
    }>
  }>()

  filtered.forEach((med: any) => {
    med.listings.forEach((l: any) => {
      if (!pharmacyMap.has(l.pharmacy.id)) {
        pharmacyMap.set(l.pharmacy.id, {
          pharmacy: l.pharmacy,
          totalSearched: searchTerms.length,
          foundCount: 0,
          medications: [],
        })
      }
      const entry = pharmacyMap.get(l.pharmacy.id)
      if (entry && !entry.medications.find((x: any) => x.medication.id === med.id)) {
        entry.foundCount += 1
        entry.medications.push({ medication: med, listing: l })
      }
    })
  })

  const pharmacyResults = Array.from(pharmacyMap.values()).map((p) => ({
    ...p,
    availabilityPercent:
      searchTerms.length > 0 ? Math.round((p.foundCount / searchTerms.length) * 100) : 0,
  }))

  // Pharmacies annuaire (OSM) — affichées après les vérifiées
  const directoryPharmacies = await db.pharmacy.findMany({
    where: {
      verificationStatus: 'directory',
      ...(commune ? { commune } : {}),
    },
    orderBy: [{ commune: 'asc' }, { name: 'asc' }],
    take: 20,
  })

  const directoryPharmaciesWithDistance = lat && lng
    ? directoryPharmacies.map((p) => ({
        ...p,
        distance: p.lat && p.lng ? haversineKm(lat, lng, p.lat, p.lng) : null,
      }))
    : directoryPharmacies.map((p) => ({ ...p, distance: null }))

  // Tri : 100% disponibles d'abord, puis partiels, puis par distance
  pharmacyResults.sort((a: any, b: any) => {
    if (a.availabilityPercent !== b.availabilityPercent) {
      return b.availabilityPercent - a.availabilityPercent
    }
    if (lat && lng && a.pharmacy.lat && a.pharmacy.lng && b.pharmacy.lat && b.pharmacy.lng) {
      const da = haversineKm(lat, lng, a.pharmacy.lat, a.pharmacy.lng)
      const db_ = haversineKm(lat, lng, b.pharmacy.lat, b.pharmacy.lng)
      return da - db_
    }
    return 0
  })

  return (
    <main className="min-h-screen">
      <header className="bg-teal-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl md:text-4xl font-bold">
            Le médicament existe-t-il… et à quel prix, maintenant ?
          </h1>
          <p className="mt-2 text-teal-100 max-w-2xl">
            Recherchez un ou plusieurs médicaments par commune. Prix affiché par la pharmacie, stock et statut de garde à l’instant T.
          </p>
          <SearchBar
            initialQuery={q}
            initialCommune={commune}
            initialOnlyStock={onlyStock}
            initialOnlyGarde={onlyGarde}
          />
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-8">
        {q ? (
          <div className="space-y-4">
            <h2 className="font-semibold text-lg">
              Résultats pour « {q} »
              {commune && ` à ${commune}`}
              {searchTerms.length > 1 && (
                <span className="text-slate-500 text-sm font-normal ml-2">
                  ({searchTerms.length} médicament(s) recherché(s))
                </span>
              )}
            </h2>

            {pharmacyResults.length === 0 && (
              <div className="space-y-4">
                <p className="text-slate-500 text-center py-4">
                  Aucune pharmacie ne propose ces médicaments pour les filtres sélectionnés.
                </p>
                <StockAlertForm medication={searchTerms.join(', ')} commune={commune} />
              </div>
            )}

            {pharmacyResults.map((p: any) => (
              <div
                key={p.pharmacy.id}
                className="bg-white rounded-2xl shadow-sm border p-4 md:p-5"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{p.pharmacy.name}</h3>
                    <p className="text-sm text-slate-600">
                      {p.pharmacy.address}, {p.pharmacy.commune}
                      {p.pharmacy.quartier ? ` · ${p.pharmacy.quartier}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.pharmacy.isGarde && (
                      <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                        🕒 De garde
                      </span>
                    )}
                    <span
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        p.availabilityPercent === 100
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.foundCount}/{p.totalSearched} trouvé(s)
                    </span>
                    {p.distance != null && (
                      <span className="text-xs text-slate-500">
                        {p.distance.toFixed(1)} km
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {p.medications.map((m: any) => (
                    <div
                      key={m.listing.id}
                      className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 text-sm"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-slate-800">
                          {m.medication.name} {m.medication.dosage}
                        </p>
                        <p className="text-xs text-slate-500">
                          {m.medication.form}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.listing.quantityStatus === 'en_stock'
                              ? 'bg-teal-100 text-teal-700'
                              : m.listing.quantityStatus === 'rupture'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {m.listing.quantityStatus.replace('_', ' ')}
                        </span>
                        {m.listing.priceFcfa && (
                          <span className="font-semibold text-slate-800">
                            {m.listing.priceFcfa.toLocaleString('fr-FR')} FCFA
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {directoryPharmaciesWithDistance.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  🏪 Annuaire OSM — Pharmacies référencées (appeler pour vérifier le stock)
                </h2>
                <div className="space-y-2">
                  {directoryPharmaciesWithDistance.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-50 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex-1">
                          <h3 className="font-bold text-sm text-slate-800">{p.name}</h3>
                          <p className="text-xs text-slate-600">
                            {p.address}, {p.commune}
                            {p.quartier ? ` · ${p.quartier}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[10px]"
                          >
                            Annuaire • Appeler pour vérifier le stock
                          </span>
                          {p.distance != null && (
                            <span className="text-slate-500">
                              {p.distance.toFixed(1)} km
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 flex gap-2 flex-wrap text-xs">
                        {p.phone && (
                          <a
                            href={`tel:${p.phone}`}
                            className="bg-teal-600 text-white px-3 py-1 rounded-lg hover:bg-teal-700"
                          >
                            📞 Appeler
                          </a>
                        )}
                        {p.whatsapp && (
                          <a
                            href={`https://wa.me/${p.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Bonjour, j'ai vu votre pharmacie sur MediScan CI. Avez-vous des médicaments disponibles en stock ?`)}`}
                            target="_blank"
                            rel="noopener"
                            className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700"
                          >
                            💬 WhatsApp
                          </a>
                        )}
                        {(p.lat && p.lng) && (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}
                            target="_blank"
                            rel="noopener"
                            className="bg-slate-600 text-white px-3 py-1 rounded-lg hover:bg-slate-700"
                          >
                            📍 Itinéraire
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-slate-500 py-12">
            <p className="text-lg">Commencez par saisir un médicament dans la barre de recherche.</p>
            <p className="text-sm mt-2">
              Exemples : paracétamol, amoxicilline, artemether, metformine…
            </p>
          </div>
        )}
      </section>
    </main>
  )
}
