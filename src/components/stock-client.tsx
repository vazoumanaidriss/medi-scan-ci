'use client'

import { useState } from 'react'

type Medication = {
  id: string
  name: string
  dosage: string
  form: string
}

type Listing = {
  id: string
  medicationId: string
  quantityStatus: string
  priceFcfa: number | null
}

export default function StockPage({
  medications,
  listings,
  pharmacyId,
}: {
  medications: Medication[]
  listings: Listing[]
  pharmacyId: string
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const [price, setPrice] = useState('')
  const [status, setStatus] = useState<'en_stock' | 'rupture' | 'reserve'>('en_stock')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' }>({ text: '', type: 'success' })
  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState<{ text: string; type: 'success' | 'error' }>({ text: '', type: 'success' })

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setImportMessage({ text: '', type: 'success' })
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/pharmacy/stock/import', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      const text = `✅ ${data.updated} produit(s) mis à jour${data.errors > 0 ? ` · ${data.errors} erreur(s)` : ''}`
      setImportMessage({ text, type: 'success' })
      setTimeout(() => window.location.reload(), 1500)
    } catch (err: any) {
      setImportMessage({ text: err.message || 'Erreur lors de l\'import', type: 'error' })
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  const listingFor = (medId: string) => listings.find((l) => l.medicationId === medId)

  async function save(medId: string) {
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy/stock', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: medId,
          quantityStatus: status,
          priceFcfa: price ? parseInt(price, 10) : undefined,
        }),
      })
      if (!res.ok) throw new Error('Échec de la mise à jour')
      setMessage({ text: 'Stock mis à jour', type: 'success' })
      setEditing(null)
      setTimeout(() => window.location.reload(), 600)
    } catch {
      setMessage({ text: 'Erreur lors de la mise à jour', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Gestion du stock</h1>
        <a
          href="/pharmacien/dashboard"
          className="text-sm text-teal-600 hover:underline"
        >
          ← Retour au tableau de bord
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-5">
        <div className="mb-4 p-4 bg-slate-50 rounded-xl">
          <p className="text-sm font-medium mb-2">📥 Import CSV/Excel (méthode rapide)</p>
          <p className="text-xs text-slate-600 mb-3">
            Colonnes attendues : <code>Nom_Produit, Code_CIP, Prix_FCFA, Quantite_ou_Statut</code>
          </p>
          <input
            type="file"
            accept=".csv,.txt,.xlsx"
            onChange={handleImport}
            disabled={importing}
            className="block w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-600 file:text-white hover:file:bg-teal-700"
          />
          {importing && (
            <p className="text-xs text-slate-500 mt-2">Import en cours...</p>
          )}
          {importMessage.text && (
            <p
              className={`text-xs mt-2 ${
                importMessage.type === 'success' ? 'text-teal-700' : 'text-rose-700'
              }`}
            >
              {importMessage.text}
            </p>
          )}
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Modifiez le statut et le prix de chaque médicament. Les changements sont visibles immédiatement pour les patients.
        </p>

        <div className="space-y-3">
          {medications.map((med) => {
            const existing = listingFor(med.id)
            const isEditing = editing === med.id

            if (isEditing) {
              return (
                <div key={med.id} className="border rounded-xl p-4 bg-teal-50">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{med.name} {med.dosage}</p>
                      <p className="text-xs text-slate-500">{med.form}</p>
                    </div>
                    <button
                      onClick={() => setEditing(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      Annuler
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Statut
                      </label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as any)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      >
                        <option value="en_stock">En stock</option>
                        <option value="rupture">Rupture</option>
                        <option value="reserve">Réservation possible</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Prix (FCFA)
                      </label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="0"
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => save(med.id)}
                      disabled={saving}
                      className="flex-1 bg-teal-600 text-white py-2 rounded-xl text-sm disabled:opacity-60 hover:bg-teal-700"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>
              )
            }

            return (
              <div key={med.id} className="border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{med.name} {med.dosage}</p>
                  <p className="text-xs text-slate-500">{med.form}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                      existing?.quantityStatus === 'en_stock'
                        ? 'bg-teal-100 text-teal-700'
                        : existing?.quantityStatus === 'rupture'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {existing?.quantityStatus?.replace('_', ' ') || 'Non référencé'}
                  </span>
                  {existing?.priceFcfa && (
                    <span className="text-xs text-slate-500">
                      {existing.priceFcfa.toLocaleString('fr-FR')} FCFA
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setEditing(med.id)
                      setStatus((existing?.quantityStatus as any) || 'en_stock')
                      setPrice(existing?.priceFcfa?.toString() || '')
                    }}
                    className="text-teal-600 text-xs underline hover:text-teal-800"
                  >
                    Modifier
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {message.text && (
        <div
          className={`p-3 rounded-lg text-sm text-center ${
            message.type === 'success' ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  )
}