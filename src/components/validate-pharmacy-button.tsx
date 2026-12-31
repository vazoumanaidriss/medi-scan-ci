'use client'

import { useState } from 'react'

export default function ValidatePharmacyButton({
  pharmacyId,
  action,
  label,
}: {
  pharmacyId: string
  action: 'active' | 'suspended'
  label: string
}) {
  const [saving, setSaving] = useState(false)

  async function handleClick() {
    setSaving(true)
    try {
      const res = await fetch('/api/pharmacy/validation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pharmacyId, action }),
      })
      if (!res.ok) throw new Error('Échec de la validation')
      window.location.reload()
    } catch {
      alert('Erreur lors de la validation')
    } finally {
      setSaving(false)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={saving}
      className="flex-1 px-3 py-2 rounded-lg text-sm disabled:opacity-60"
      style={{
        backgroundColor: action === 'active' ? '#059669' : '#e5e7eb',
        color: action === 'active' ? 'white' : '#374151',
      }}
    >
      {saving ? '…' : label}
    </button>
  )
}
