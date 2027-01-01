'use client'

import { useState } from 'react'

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

export default function RegisterPharmacy() {
  const [form, setForm] = useState({
    name: '',
    address: '',
    commune: '',
    quartier: '',
    phone: '',
    whatsapp: '',
    lat: '',
    lng: '',
    pharmacistName: '',
    onpciNumber: '',
    insurances: '',
    email: '',
    password: '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' }>({
    text: '',
    type: 'success',
  })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy/register', {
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
          pharmacistName: form.pharmacistName,
          onpciNumber: form.onpciNumber || undefined,
          insurances: form.insurances ? form.insurances.split(',').map((s) => s.trim()) : [],
          email: form.email,
          password: form.password,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setMessage({ text: data.message, type: 'success' })
      setTimeout(() => {
        window.location.href = '/pharmacien/dashboard'
      }, 2000)
      setForm({
        name: '', address: '', commune: '', quartier: '', phone: '', whatsapp: '',
        lat: '', lng: '', pharmacistName: '', onpciNumber: '', insurances: '',
        email: '', password: '',
      })
    } catch (e: any) {
      setMessage({ text: e.message || 'Erreur lors de l\'inscription', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-2">
        <a href="/pharmacies" className="text-teal-600 hover:underline">
          ← Retour aux pharmacies
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-2">Inscription de votre pharmacie</h1>
        <p className="text-slate-600 mb-6">
          Votre compte sera créé avec le statut « En attente de validation ». Il sera activé par l’équipe MediScan CI après vérification.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nom de l’officine *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex : Pharmacie du Soleil"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Commune *</label>
              <select
                value={form.commune}
                onChange={(e) => setForm({ ...form, commune: e.target.value })}
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Sélectionner</option>
                {COMMUNES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Adresse *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Rue, avenue, quartier…"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quartier / Repère</label>
              <input
                type="text"
                value={form.quartier}
                onChange={(e) => setForm({ ...form, quartier: e.target.value })}
                placeholder="Ex : Riviera 2"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Téléphone *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+225 07 00 00 00 00"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">WhatsApp</label>
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="+225 07 00 00 00 00"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nom du pharmacien titulaire *</label>
              <input
                type="text"
                value={form.pharmacistName}
                onChange={(e) => setForm({ ...form, pharmacistName: e.target.value })}
                placeholder="Nom complet"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">N° ONPCI</label>
              <input
                type="text"
                value={form.onpciNumber}
                onChange={(e) => setForm({ ...form, onpciNumber: e.target.value })}
                placeholder="Numéro d’inscription Ordre"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Assurances acceptées (séparées par virgule)</label>
            <input
              type="text"
              value={form.insurances}
              onChange={(e) => setForm({ ...form, insurances: e.target.value })}
              placeholder="MUGEF-CI, CMU, Mutuelles…"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <p className="text-xs text-slate-500 mt-1">
              Ex : MUGEF-CI, CMU, Mutuelle des Fonctionnaires
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Latitude (GPS)</label>
              <input
                type="number"
                step="any"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                placeholder="5.3201"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Longitude (GPS)</label>
              <input
                type="number"
                step="any"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                placeholder="-4.0696"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="pharmacien@exemple.com"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mot de passe *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-teal-600 text-white px-5 py-3 rounded-xl text-sm font-medium disabled:opacity-60 hover:bg-teal-700"
          >
            {saving ? 'Enregistrement…' : "S'inscrire"}
          </button>
        </form>

        {message.text && (
          <div
            className={`mt-4 p-3 rounded-lg text-sm text-center ${
              message.type === 'success'
                ? 'bg-teal-100 text-teal-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  )
}
