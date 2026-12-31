import { db } from '@/lib/db'
import { haversineKm } from '@/components/use-geolocation'
import SearchBar from '@/components/search-bar'
import ResultCard from '@/components/result-card'

export default async function Home({
  searchParams,
}: {
  searchParams: { q?: string; commune?: string; stock?: string; garde?: string; lat?: string; lng?: string }
}) {
  const q = (searchParams.q ?? '').trim()
  const commune = searchParams.commune ?? ''
  const onlyStock = searchParams.stock === '1'
  const onlyGarde = searchParams.garde === '1'
  const lat = searchParams.lat ? parseFloat(searchParams.lat) : null
  const lng = searchParams.lng ? parseFloat(searchParams.lng) : null

  const medications = q
    ? await db.medication.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { inn: { contains: q } },
          ],
        },
        include: {
          listings: {
            include: { pharmacy: true },
            where: commune ? { pharmacy: { commune } } : undefined,
          },
        },
        take: 20,
      })
    : []

  // Filtrage et tri
  let filtered = medications.map((m) => ({
    ...m,
    listings: m.listings.filter((l) => {
      if (onlyStock && l.quantityStatus !== 'en_stock') return false
      if (onlyGarde && !l.pharmacy.isGarde) return false
      return true
    }),
  }))

  // Calcul de distance si géolocalisation disponible
  if (lat && lng) {
    filtered = filtered.map((m) => ({
      ...m,
      listings: m.listings
        .map((l) => ({
          ...l,
          distance: l.pharmacy.lat && l.pharmacy.lng
            ? haversineKm(lat, lng, l.pharmacy.lat, l.pharmacy.lng)
            : null,
        }))
        .sort((a, b) => {
          if (a.distance == null) return 1
          if (b.distance == null) return -1
          return a.distance - b.distance
        }),
    }))
  }

  return (
    <main className="min-h-screen">
      <header className="bg-teal-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl md:text-4xl font-bold">Le médicament existe-t-il… et à quel prix, maintenant ?</h1>
          <p className="mt-2 text-teal-100 max-w-2xl">
            Recherchez un médicament par commune. Prix affiché par la pharmacie, stock et statut de garde à l’instant T.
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
              Résultats pour « {q} » {commune && `à ${commune}`} — {filtered.length} médicament(s)
            </h2>
            {filtered.length === 0 && (
              <p className="text-slate-500">Aucun médicament trouvé. Essayez une autre orthographe.</p>
            )}
            {filtered.map((m) => (
              <ResultCard key={m.id} medication={m} />
            ))}
          </div>
        ) : (
          <div className="text-center text-slate-500 py-12">
            <p className="text-lg">Commencez par saisir un médicament dans la barre de recherche.</p>
            <p className="text-sm mt-2">Exemples : paracétamol, amoxicilline, artemether, metformine…</p>
          </div>
        )}
      </section>
    </main>
  )
}
