'use client'

import { useState } from 'react'

export default function StockAlertForm({
  medication,
  commune,
}: {
  medication?: string
  commune?: string
}) {
  const [med, setMed] = useState(medication ?? '')
  const [comm, setComm] = useState(commune ?? '')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' }>({
    text: '',
    type: 'success',
  })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, medication: med, commune: comm }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setMessage({ text: 'Merci ! Alerte enregistrée.', type: 'success' })
      setSaving(false)
      setMed('')
      setComm('')
      setPhone('')
    } catch (e: any) {
      setMessage({ text: e.message || 'Erreur lors de l\'enregistrement', type: 'error' })
      setSaving(false)
    }
  }

  return (
    <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 md:p-6">
      <h3 className="font-bold text-lg text-teal-900 mb-1">
        🔔 Recevoir une alerte de retour en stock
      </h3>
      <p className="text-sm text-teal-800 mb-4">
        Soyez notifié dès qu’une pharmacie de la commune <b>{comm || 'choisie'}</b> ajoute ce médicament.
      </p>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-teal-900 mb-1">Médicament</label>
            <input
              type="text"
              value={med}
              onChange={(e) => setMed(e.target.value)}
              placeholder="Ex : paracétamol 500 mg"
              required
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-teal-900 mb-1">Commune</label>
            <input
              type="text"
              value={comm}
              onChange={(e) => setComm(e.target.value)}
              placeholder="Ex : Yopougon"
              required
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-teal-900 mb-1">
            Téléphone (+225...)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+225 07 00 00 00 00"
            required
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm disabled:opacity-60 hover:bg-teal-700"
        >
          {saving ? 'Enregistrement...' : 'Recevoir l\'alerte'}
        </button>
      </form>

      {message.text && (
        <div
          className={`mt-3 p-3 rounded-lg text-sm text-center ${
            message.type === 'success'
              ? 'bg-teal-200 text-teal-900'
              : 'bg-rose-200 text-rose-900'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  )
}
