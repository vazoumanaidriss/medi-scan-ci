'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useGeolocation } from './use-geolocation'
import PrescriptionScanner from './prescription-scanner'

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

export default function SearchBar({
  initialQuery = '',
  initialCommune = '',
  initialOnlyStock = false,
  initialOnlyGarde = false,
}: {
  initialQuery?: string
  initialCommune?: string
  initialOnlyStock?: boolean
  initialOnlyGarde?: boolean
}) {
  const router = useRouter()
  const [query, setQuery] = useState(initialQuery)
  const [commune, setCommune] = useState(initialCommune)
  const [onlyStock, setOnlyStock] = useState(initialOnlyStock)
  const [onlyGarde, setOnlyGarde] = useState(initialOnlyGarde)
  const geo = useGeolocation()

  function handleExtracted(medications: string[]) {
    setQuery(medications.join(', '))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (commune) params.set('commune', commune)
    if (onlyStock) params.set('stock', '1')
    if (onlyGarde) params.set('garde', '1')
    if (geo.lat && geo.lng) {
      params.set('lat', geo.lat.toString())
      params.set('lng', geo.lng.toString())
    }
    router.push(`/?${params.toString()}`)
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <div className="flex flex-col md:flex-row gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex : paracétamol, amoxicilline (séparés par une virgule)"
          className="flex-1 px-4 py-3 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-300"
        />
        <select
          value={commune}
          onChange={(e) => setCommune(e.target.value)}
          className="md:w-56 px-4 py-3 rounded-xl text-slate-900"
        >
          <option value="">Toutes les communes</option>
          {COMMUNES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-white text-teal-700 font-semibold px-5 py-3 rounded-xl hover:bg-teal-50"
        >
          Rechercher
        </button>
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-white">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyStock}
            onChange={(e) => setOnlyStock(e.target.checked)}
            className="accent-teal-600"
          />
          Disponible maintenant
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyGarde}
            onChange={(e) => setOnlyGarde(e.target.checked)}
            className="accent-teal-600"
          />
          Uniquement de garde
        </label>
        {geo.lat && geo.lng && (
          <span className="text-teal-200 text-xs">
            📍 Position détectée — les résultats seront triés par distance
          </span>
        )}
        {geo.error && (
          <span className="text-teal-200 text-xs">
            📍 Géolocalisation non disponible
          </span>
        )}
      </div>
      <div className="flex justify-end">
        <PrescriptionScanner onExtracted={handleExtracted} />
      </div>
    </form>
  )
}
