'use client'

import { useState } from 'react'

type Medication = {
  id: string
  name: string
  dosage: string
}

type RequestButtonProps = {
  pharmacyId: string
  medications?: Medication[]
}

export default function RequestButton({ pharmacyId, medications = [] }: RequestButtonProps) {
  const [open, setOpen] = useState(false)
  const [medicationId, setMedicationId] = useState('')
  const [patientName, setPatientName] = useState('')
  const [patientPhone, setPatientPhone] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pharmacyId,
          medicationId: medicationId || undefined,
          patientName,
          patientPhone,
          message,
        }),
      })
      if (!res.ok) throw new Error('Échec')
      setDone(true)
    } catch {
      setDone(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      {done ? (
        <div className="p-3 rounded-lg bg-teal-100 text-teal-800 text-sm">
          Demande envoyée. La pharmacie vous contactera. (Simulation)
        </div>
      ) : (
        <>
          <button
            onClick={() => setOpen((v) => !v)}
            className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700"
          >
            {open ? 'Annuler' : 'Demander le stock'}
          </button>

          {open && (
            <form onSubmit={submit} className="border rounded-xl p-4 grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nom</label>
                <input
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  required
                  placeholder="+225 07 …"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Médicament (optionnel)</label>
                <select
                  value={medicationId}
                  onChange={(e) => setMedicationId(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">Pas de précision</option>
                  {medications.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.dosage}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 min-h-[60px]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-800 text-white py-2 rounded-xl disabled:opacity-60"
                >
                  {loading ? 'Envoi…' : 'Envoyer la demande'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  )
}
