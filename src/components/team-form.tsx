'use client'

import { useState } from 'react'

export default function TeamForm() {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' }>({
    text: '',
    type: 'success',
  })

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const phone = (fd.get('phone') as string) || ''
    const name = (fd.get('name') as string) || ''
    setSaving(true)
    setMessage({ text: '', type: 'success' })
    try {
      const res = await fetch('/api/pharmacien/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      setMessage({ text: `Compte créé pour ${data.name || phone}`, type: 'success' })
      form.reset()
      setTimeout(() => window.location.reload(), 1500)
    } catch (err: any) {
      setMessage({ text: err.message || 'Erreur lors de la création', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:flex-wrap">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-slate-700">Téléphone *</label>
        <input
          name="phone"
          type="tel"
          placeholder="+225 07 00 00 00 00"
          required
          className="border rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-slate-700">Nom *</label>
        <input
          name="name"
          type="text"
          placeholder="Nom complet"
          required
          className="border rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div className="flex gap-2 items-center w-full">
        <button
          type="submit"
          disabled={saving}
          className="bg-teal-600 text-white px-5 py-2 rounded-xl text-sm hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? 'Création…' : 'Créer le compte'}
        </button>
        <p className="text-xs text-slate-500">Rôle : Auxiliaire (stock uniquement)</p>
      </div>
      {message.text && (
        <div
          className={`w-full p-2 rounded-lg text-sm text-center ${
            message.type === 'success'
              ? 'bg-teal-100 text-teal-800'
              : 'bg-rose-100 text-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}
    </form>
  )
}
