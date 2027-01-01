'use client'

import { useState } from 'react'

const COMMUNES = [
  'Yopougon', 'Cocody', 'Marcory', 'Plateau', 'Treichville', 'Abobo', 'Adjamé',
  'Koumassi', 'Port-Bouët', 'Bingerville', 'Bouaké', 'Yamoussoukro', 'San-Pédro',
  'Korhogo', 'Daloa',
]

export default function OnboardingPharmacy() {
  const [form, setForm] = useState({
    name: '', address: '', commune: '', quartier: '', phone: '', whatsapp: '',
    lat: '', lng: '', onpciNumber: '', insurances: '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' }>({ text: '', type: 'success' })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          address: form.address,
          commune: form.commune,
          quartier: form.quartier || undefined,
          phone: form.phone,
          whatsapp: form.whatsapp || undefined,
          lat: form.lat ? parseFloat(form.lat) : undefined,
          lng: form.lng ? parseFloat(form.lng) : undefined,
          onpciNumber: form.onpciNumber || undefined,
          insurances: form.insurances ? form.insurances.split(',').map((s) => s.trim()) : [],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setMessage({ text: 'Pharmacie créée et liée à votre compte. Activation en cours par l\'équipe PharmaDispo CI.', type: 'success' })
      setTimeout(() => { window.location.href = '/pharmacien/dashboard' }, 1500)
    } catch (e: any) {
      setMessage({ text: e.message || 'Erreur', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-2">Compléter les informations de mon officine</h1>
        <p className="text-slate-600 mb-6">
          Votre compte n'a pas encore de pharmacie associée. Renseignez les informations de votre officine pour accéder à l'espace de gestion.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nom de l'officine *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Commune *</label>
              <select value={form.commune} onChange={(e) => setForm({ ...form, commune: e.target.value })} required className="w-full border rounded-lg px-3 py-2 text-sm">
                <option value="">Sélectionner</option>
                {COMMUNES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Adresse *</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quartier / Repère</label>
              <input type="text" value={form.quartier} onChange={(e) => setForm({ ...form, quartier: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Téléphone *</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">WhatsApp</label>
              <input type="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">N° ONPCI</label>
              <input type="text" value={form.onpciNumber} onChange={(e) => setForm({ ...form, onpciNumber: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Assurances (virgule)</label>
              <input type="text" value={form.insurances} onChange={(e) => setForm({ ...form, insurances: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Latitude (GPS)</label>
              <input type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Longitude (GPS)</label>
              <input type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>

          <button type="submit" disabled={saving} className="w-full sm:w-auto bg-teal-600 text-white px-5 py-3 rounded-xl text-sm font-medium disabled:opacity-60 hover:bg-teal-700">
            {saving ? 'Enregistrement…' : "Enregistrer mon officine"}
          </button>
        </form>

        {message.text && (
          <div className={`mt-4 p-3 rounded-lg text-sm text-center ${
            message.type === 'success' ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'
          }`}>
            {message.text}
          </div>
        )}
      </div>
    </main>
  )
}
