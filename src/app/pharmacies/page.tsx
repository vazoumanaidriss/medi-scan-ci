import Link from 'next/link'
import { db } from '@/lib/db'
import { PharmacyCard } from '@/components/pharmacy-card'

export default async function PharmaciesList({
  searchParams,
}: {
  searchParams: { commune?: string; garde?: string; q?: string }
}) {
  const commune = searchParams.commune ?? ''
  const garde = searchParams.garde === '1'
  const q = searchParams.q ?? ''

  const pharmacies = await db.pharmacy.findMany({
    where: {
      ...(commune ? { commune } : {}),
      ...(garde ? { isGarde: true } : {}),
      ...(q ? { name: { contains: q } } : {}),
      verificationStatus: 'active',
    },
    orderBy: [{ commune: 'asc' }, { name: 'asc' }],
    take: 50,
    include: {
      listings: {
        where: { isActive: true },
        take: 5,
      },
    },
  })

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-4 flex justify-between items-center">
        <a
          href="/pharmacies/register"
          className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700"
        >
          + Inscrire ma pharmacie
        </a>
        <nav className="flex gap-2 flex-wrap">
        {['Yopougon', 'Cocody', 'Marcory', 'Plateau', 'Treichville', 'Abobo', 'Adjamé', 'Koumassi', 'Port-Bouët', 'Bingerville', 'Bouaké', 'Yamoussoukro', 'San-Pédro', 'Korhogo', 'Daloa'].map((c) => (
          <Link
            key={c}
            href={`/pharmacies?commune=${encodeURIComponent(c)}${garde ? '&garde=1' : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
            className={`px-4 py-2 rounded-xl border text-sm ${
              commune === c ? 'bg-teal-600 text-white border-teal-600' : 'bg-white hover:bg-teal-50 text-slate-600 border-slate-200'
            }`}
          >
            {c}
          </Link>
        ))}
      </nav>
      </div>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pharmacies.length === 0 ? (
          <p className="col-span-3 text-center text-slate-500 py-12">
            Aucune pharmacie trouvée avec ces filtres.
          </p>
        ) : (
          pharmacies.map((ph) => (
            <PharmacyCard key={ph.id} pharmacy={ph} />
          ))
        )}
      </section>
    </main>
  )
}
