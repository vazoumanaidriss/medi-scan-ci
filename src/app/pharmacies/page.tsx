import Link from 'next/link'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { PharmacyCard } from '@/components/pharmacy-card'

const COMMUNES = [
  'Yopougon',
  'Cocody',
  'Marcory',
  'Plateau',
  'Treichville',
  'Abobo',
  'Adjamé',
  'Koumassi',
  'Port-Bouët',
  'Bingerville',
  'Bouaké',
  'Yamoussoukro',
  'San-Pédro',
  'Korhogo',
  'Daloa',
]

function communeFilter(c: string) {
  const pattern = { contains: c, mode: 'insensitive' as const }
  return {
    OR: [
      { commune: pattern },
      { address: pattern },
      { quartier: pattern },
      { name: pattern },
    ],
  }
}

export default async function PharmaciesList({
  searchParams,
}: {
  searchParams: { commune?: string; garde?: string; q?: string }
}) {
  const commune = searchParams.commune ?? ''
  const garde = searchParams.garde === '1'
  const q = searchParams.q ?? ''

  const and: any[] = [{ verificationStatus: { in: ['active', 'directory'] } }]
  if (commune) and.push(communeFilter(commune))
  if (garde) and.push({ isGarde: true })
  if (q) {
    const qp = { contains: q, mode: 'insensitive' as const }
    and.push({
      OR: [
        { name: qp },
        { address: qp },
        { quartier: qp },
        { commune: qp },
      ],
    })
  }

  const pharmacies = await db.pharmacy.findMany({
    where: { AND: and },
    orderBy: [{ verificationStatus: 'asc' }, { name: 'asc' }],
    take: commune ? 100 : 30,
    include: {
      listings: {
        where: { isActive: true },
        take: 5,
      },
    },
  })

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 overflow-x-hidden">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Pharmacies</h1>
        <nav className="flex gap-2 flex-wrap">
          {['Garde', 'Toutes'].map((t) => (
            <Link
              key={t}
              href={`/pharmacies${t === 'Garde' ? '?garde=1' : ''}`}
              className={`px-4 py-2 rounded-xl border text-sm ${
                (t === 'Garde') === garde
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {t}
            </Link>
          ))}
        </nav>
      </div>

      {/* Communes : barre horizontale défilante sur mobile */}
      <div className="mb-4 overflow-x-auto pb-2 -mx-4 px-4">
        <div className="flex gap-2 w-max">
          <Link
            href={`/pharmacies${garde ? '?garde=1' : ''}`}
            className={`whitespace-nowrap px-4 py-2 rounded-xl border text-sm ${
              commune === ''
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white hover:bg-teal-50 text-slate-600 border-slate-200'
            }`}
          >
            Toutes
          </Link>
          {COMMUNES.map((c) => (
            <Link
              key={c}
              href={`/pharmacies?commune=${encodeURIComponent(c)}${garde ? '&garde=1' : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`whitespace-nowrap px-4 py-2 rounded-xl border text-sm ${
                commune === c
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white hover:bg-teal-50 text-slate-600 border-slate-200'
              }`}
            >
              {c}
            </Link>
          ))}
        </div>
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
