'use client'

import { useState } from 'react'

export default function GardeToggle({
  pharmacyId,
  isGarde,
  gardeUntil,
}: {
  pharmacyId: string
  isGarde: boolean
  gardeUntil: string | null
}) {
  const [saving, setSaving] = useState(false)
  const [active, setActive] = useState(isGarde)

  async function handleToggle(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.checked
    setActive(value)
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy/garde', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGarde: value, gardeUntil: value ? undefined : null }),
      })
      if (!res.ok) throw new Error('Échec de la mise à jour')
      if (value) {
        // Recharger pour obtenir la date calculée
        window.location.reload()
        return
      }
      setTimeout(() => window.location.reload(), 500)
    } catch {
      setActive(!value)
      alert('Erreur lors de la mise à jour du statut de garde')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={active && saving === false ? isGarde : active}
          onChange={handleToggle}
          disabled={saving}
        />
        <div
          className={`w-12 h-6 rounded-full transition-colors peer-checked:bg-amber-500 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-200 ${
            active ? 'bg-amber-500' : 'bg-slate-300'
          }`}
        />
        <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-6" />
      </label>
      <div>
        <span className="text-sm font-medium">
          {active ? '🕒 De garde' : 'Ouverte'}
        </span>
        {active && gardeUntil && (
          <p className="text-xs text-slate-500">
            Fin : {new Date(gardeUntil).toLocaleString('fr-FR')}
          </p>
        )}
      </div>
      {saving && <span className="text-xs text-slate-400">Mise à jour…</span>}
    </div>
  )
}
