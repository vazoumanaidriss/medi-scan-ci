import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import RequestButton from '@/components/request-button'
import { PharmacyCard } from '@/components/pharmacy-card'

export default async function PharmacyDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const pharmacy = await db.pharmacy.findUnique({
    where: { id: params.id },
    include: {
      listings: {
        include: { medication: true },
        orderBy: { lastUpdated: 'desc' },
      },
    },
  })

  if (!pharmacy) notFound()

  const medications = await db.medication.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
  })

  const inStock = pharmacy.listings.filter((l) => l.quantityStatus === 'en_stock')

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/pharmacies" className="text-teal-600 text-sm hover:underline">
        ← Retour aux pharmacies
      </Link>

      <div className="mt-4 bg-white rounded-2xl shadow-sm border p-5 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{pharmacy.name}</h1>
            <p className="text-slate-600 mt-1">
              {pharmacy.address}, {pharmacy.commune}
              {pharmacy.quartier ? ` · ${pharmacy.quartier}` : ''}
            </p>
            <div className="flex gap-2 flex-wrap mt-3">
              {pharmacy.isGarde && (
                <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                  🕒 De garde
                </span>
              )}
              <span className={`px-2 py-1 rounded text-[10px] font-bold capitalize ${
                pharmacy.status === 'ouverte' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-700'
              }`}>
                {pharmacy.status}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-0">
            {pharmacy.phone && (
              <a
                href={`tel:${pharmacy.phone}`}
                className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700"
              >
                Appeler
              </a>
            )}
            {pharmacy.whatsapp && (
              <a
                href={`https://wa.me/${pharmacy.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener"
                className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-green-700"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <div className="border rounded-xl p-4">
            <h2 className="font-bold mb-2">Disponibilité ({inStock.length} produit(s) en stock)</h2>
            {pharmacy.listings.length === 0 ? (
              <p className="text-slate-500 text-sm">Aucun produit référencé.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {pharmacy.listings.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-medium">
                      {l.medication.name} {l.medication.dosage}
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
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
                      {l.priceFcfa && (
                        <span className="font-semibold">{l.priceFcfa.toLocaleString('fr-FR')} FCFA</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border rounded-xl p-4">
            <h2 className="font-bold mb-2">Informations</h2>
            <dl className="text-sm space-y-1">
              <div><dt className="text-slate-500">Commune</dt><dd className="font-medium">{pharmacy.commune}</dd></div>
              {pharmacy.quartier && (
                <div><dt className="text-slate-500">Quartier</dt><dd className="font-medium">{pharmacy.quartier}</dd></div>
              )}
              <div><dt className="text-slate-500">Téléphone</dt><dd className="font-medium">{pharmacy.phone || '—'}</dd></div>
              <div><dt className="text-slate-500">Abonnement</dt><dd className="font-medium">{pharmacy.subscriptionPlan}</dd></div>
              <div><dt className="text-slate-500">Dernière mise à jour</dt><dd className="font-medium">
                {new Date(pharmacy.updatedAt).toLocaleString('fr-FR')}
              </dd></div>
            </dl>
          </div>
        </div>

        <div className="mt-6 border-t pt-4">
          <h2 className="font-bold mb-3">Demander un médicament à cette pharmacie</h2>
          <RequestButton pharmacyId={pharmacy.id} medications={medications} />
        </div>
      </div>
    </main>
  )
}
