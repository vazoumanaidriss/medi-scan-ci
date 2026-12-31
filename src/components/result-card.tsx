import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

type Medication = {
  id: string
  name: string
  dosage: string
  form: string
  group: string
  listings: Array<{
    id: string
    quantityStatus: string
    priceFcfa: number | null
    lastUpdated: Date
    distance?: number | null
    pharmacy: {
      id: string
      name: string
      commune: string
      quartier: string | null
      isGarde: boolean
      status: string
    }
  }>
}

export default function ResultCard({ medication }: { medication: Medication }) {
  const stock = medication.listings.filter((l) => l.quantityStatus === 'en_stock')
  const rupture = medication.listings.filter((l) => l.quantityStatus === 'rupture')

  return (
    <article className="bg-white rounded-2xl shadow-sm border p-4 md:p-5">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-lg">
              {medication.name} {medication.dosage}
            </h3>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
              {medication.form}
            </span>
            {stock.length > 0 && (
              <span className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded-full">
                En stock · {stock.length} pharmacie{stock.length > 1 ? 's' : ''}
              </span>
            )}
            {stock.length === 0 && rupture.length > 0 && (
              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-full">
                Rupture
              </span>
            )}
          </div>

          {stock.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {stock.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/pharmacies/${l.pharmacy.id}`}
                    className="font-medium text-teal-700 hover:underline"
                  >
                    {l.pharmacy.name}
                  </Link>
                  <span className="text-slate-500">
                    ({l.pharmacy.commune}
                    {l.pharmacy.quartier ? ` · ${l.pharmacy.quartier}` : ''})
                  </span>
                  {l.distance != null && (
                    <span className="text-xs text-slate-500">
                      {l.distance.toFixed(1)} km
                    </span>
                  )}
                  {l.priceFcfa ? (
                    <span className="font-semibold text-slate-800">{l.priceFcfa} FCFA</span>
                  ) : null}
                  {l.pharmacy.isGarde && (
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      De garde
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    mis à jour {formatDistanceToNow(l.lastUpdated, { addSuffix: true, locale: fr })}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {stock.length === 0 && (
            <p className="text-sm text-slate-600 mt-2">
              Aucune pharmacie avec stock confirmé pour ce filtre.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
