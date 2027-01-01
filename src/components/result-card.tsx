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
      address: string
      commune: string
      quartier: string | null
      phone: string | null
      whatsapp: string | null
      lat: number | null
      lng: number | null
      isGarde: boolean
      status: string
    }
  }>
}

function formatFCFA(n: number): string {
  return n.toLocaleString('fr-FR') + ' FCFA'
}

function freshnessColor(date: Date): string {
  const hours = (Date.now() - new Date(date).getTime()) / (1000 * 60 * 60)
  return hours < 24 ? 'text-teal-600' : 'text-amber-600'
}

async function logAnalytics(pharmacyId: string, commune: string | undefined, eventType: string, medication: string | undefined) {
  try {
    await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pharmacyId, eventType, medication, commune: commune ?? null }),
    })
  } catch {
    // ignore silently
  }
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
            <ul className="mt-3 space-y-3 text-sm text-slate-600">
              {stock.slice(0, 5).map((l) => (
                <li key={l.id} className="border-b pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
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
                    {l.pharmacy.isGarde && (
                      <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                        🕒 De garde
                      </span>
                    )}
                    {l.distance != null && (
                      <span className="text-xs text-slate-500">
                        {l.distance.toFixed(1)} km
                      </span>
                    )}
                    {l.priceFcfa ? (
                      <span className="font-semibold text-slate-800">{formatFCFA(l.priceFcfa)}</span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-3 text-xs mb-2">
                    <span className={freshnessColor(l.lastUpdated)}>
                      Mis à jour {formatDistanceToNow(l.lastUpdated, { addSuffix: true, locale: fr })}
                    </span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {l.pharmacy.phone && (
                      <a
                        href={`tel:${l.pharmacy.phone}`}
                        className="bg-teal-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-teal-700"
                        onClick={() => logAnalytics(l.pharmacy.id, l.pharmacy.commune, 'call', medication.name)}
                      >
                        📞 Appeler
                      </a>
                    )}
                    {l.pharmacy.whatsapp && (
                      <a
                        href={`https://wa.me/${l.pharmacy.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Bonjour, j'ai vu sur PharmaDispo CI que vous avez ${medication.name} ${medication.dosage} à ${l.priceFcfa ? l.priceFcfa.toLocaleString('fr-FR') : ''} FCFA. Est-il toujours disponible au comptoir ?`)}`}
                        target="_blank"
                        rel="noopener"
                        className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-green-700"
                        onClick={() => logAnalytics(l.pharmacy.id, l.pharmacy.commune, 'whatsapp', medication.name)}
                      >
                        💬 WhatsApp
                      </a>
                    )}
                    {(l.pharmacy.lat && l.pharmacy.lng) ? (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${l.pharmacy.lat},${l.pharmacy.lng}`}
                        target="_blank"
                        rel="noopener"
                        className="bg-slate-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-slate-700"
                        onClick={() => logAnalytics(l.pharmacy.id, l.pharmacy.commune, 'maps', medication.name)}
                      >
                        📍 Itinéraire
                      </a>
                    ) : (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.pharmacy.address + ', ' + l.pharmacy.commune + ', Côte d\'Ivoire')}`}
                        target="_blank"
                        rel="noopener"
                        className="bg-slate-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-slate-700"
                        onClick={() => logAnalytics(l.pharmacy.id, l.pharmacy.commune, 'maps', medication.name)}
                      >
                        📍 Itinéraire
                      </a>
                    )}
                    <button
                      onClick={async () => {
                        const res = await fetch('/api/stock/report', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ listingId: l.id }),
                        })
                        if (res.ok) alert('Merci ! Votre signalement a été enregistré.')
                        else alert('Erreur lors du signalement.')
                      }}
                      className="text-xs text-slate-400 hover:text-rose-600 underline"
                    >
                      Signaler une rupture
                    </button>
                  </div>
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
