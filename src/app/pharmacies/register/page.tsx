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
  const [showPassword, setShowPassword] = useState(false)
  const [gpsError, setGpsError] = useState('')
  const [saving, setSaving] = useState(false)

  const pwStrength = (() => {
    let score = 0
    if (form.password.length >= 8) score++
    if (/[A-Z]/.test(form.password)) score++
    if (/[a-z]/.test(form.password)) score++
    if (/[0-9]/.test(form.password)) score++
    return score
  })()
  const pwLabel = form.password.length === 0 ? '' : pwStrength >= 3 ? 'Fort' : pwStrength >= 2 ? 'Moyen' : 'Faible'
  const pwColor = form.password.length === 0 ? 'bg-slate-200' : pwStrength >= 3 ? 'bg-teal-500' : pwStrength >= 2 ? 'bg-amber-500' : 'bg-rose-500'
  const pwPercent = form.password.length === 0 ? 0 : Math.min(100, pwStrength * 25)

  function captureGPS() {
    setGpsError('')
    if (!navigator.geolocation) {
      setGpsError('Géolocalisation non supportée par ce navigateur')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: String(pos.coords.latitude), lng: String(pos.coords.longitude) }))
      },
      (err) => setGpsError('Impossible d’accéder à la position (' + err.message + ')'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }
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
          Votre compte sera créé avec le statut « En attente de validation ». Il sera activé par l’équipe PharmaDispo CI après vérification.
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
              <label className="block text-sm font-medium mb-1">N° ONPCI *</label>
              <input
                type="text"
                value={form.onpciNumber}
                onChange={(e) => setForm({ ...form, onpciNumber: e.target.value })}
                placeholder="Numéro d’inscription Ordre"
                required
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <p className="text-xs text-slate-500 mt-1">N° d’inscription à l’Ordre des Pharmaciens (vérification officielle avant activation).</p>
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
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Position GPS</label>
              <button
                type="button"
                onClick={captureGPS}
                className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700"
              >
                📍 Capturer ma position GPS actuelle
              </button>
              {gpsError && <p className="text-xs text-rose-600 mt-1">{gpsError}</p>}
              {form.lat && form.lng && (
                <p className="text-xs text-slate-500 mt-1">
                  Pos : {Number(form.lat).toFixed(6)}, {Number(form.lng).toFixed(6)}
                </p>
              )}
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
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Mot de passe *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 8 caractères : majuscule, minuscule, chiffre"
                  required
                  className="w-full border rounded-lg px-3 py-2 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 px-2"
                  aria-label="Afficher/masquer"
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded bg-slate-200">
                  <div className={`h-full rounded ${pwColor}`} style={{ width: `${pwPercent}%` }} />
                </div>
                <span className="text-xs text-slate-500">{pwLabel}</span>
              </div>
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
