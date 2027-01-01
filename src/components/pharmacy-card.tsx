type PharmacyCardProps = {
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
    verificationStatus?: string
    listings: Array<{ id: string; quantityStatus: string; priceFcfa: number | null; medicationId: string }>
  }
}

export function PharmacyCard({ pharmacy }: PharmacyCardProps) {
  const inStock = pharmacy.listings.filter((l) => l.quantityStatus === 'en_stock').length
  const displayName = /^pharmacie/i.test(pharmacy.name) ? pharmacy.name : `Pharmacie ${pharmacy.name}`
  const isDirectory = pharmacy.verificationStatus === 'directory'

  return (
    <article className="bg-white rounded-2xl shadow-sm border p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h3 className="font-bold text-lg">{displayName}</h3>
          <p className="text-sm text-slate-600">
            {pharmacy.address}, {pharmacy.commune}{pharmacy.quartier ? ` · ${pharmacy.quartier}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {!isDirectory && pharmacy.isGarde && (
            <span className="px-2 py-1 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
              De garde
            </span>
          )}
          {isDirectory ? (
            <span className="px-2 py-1 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
              Annuaire
            </span>
          ) : (
            <span className={`px-2 py-1 rounded text-[10px] font-bold ${
              pharmacy.status === 'ouverte' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-700'
            } capitalize`}>
              {pharmacy.status}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm mb-3">
        {inStock > 0 ? (
          <span className="flex items-center gap-1 text-teal-700 font-medium">
            ✓ {inStock} produit(s) en stock
          </span>
        ) : (
          <span className="text-slate-500">Aucun stock affiché</span>
        )}
      </div>

      <div className="flex gap-2 flex-wrap mb-3">
        {pharmacy.phone ? (
          <a
            href={`tel:${pharmacy.phone}`}
            className="bg-teal-600 text-white px-3 py-2 rounded-xl text-sm hover:bg-teal-700"
          >
            Appeler
          </a>
        ) : null}
        {pharmacy.whatsapp ? (
          <a
            href={`https://wa.me/${pharmacy.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Bonjour, j'ai vu votre pharmacie sur PharmaDispo CI. Avez-vous des médicaments disponibles en stock ?`)}`}
            target="_blank"
            rel="noopener"
            className="bg-green-600 text-white px-3 py-2 rounded-xl text-sm hover:bg-green-700"
          >
            WhatsApp
          </a>
        ) : null}
        {(pharmacy.lat && pharmacy.lng) ? (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${pharmacy.lat},${pharmacy.lng}`}
            target="_blank"
            rel="noopener"
            className="bg-slate-600 text-white px-3 py-2 rounded-xl text-sm hover:bg-slate-700"
          >
            Itinéraire
          </a>
        ) : null}
      </div>
    </article>
  )
}
