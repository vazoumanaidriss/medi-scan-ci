'use client'

import { useState } from 'react'

export default function PrescriptionScanner({
  onExtracted,
}: {
  onExtracted: (medications: string[]) => void
}) {
  const [scanning, setScanning] = useState(false)
  const [extracted, setExtracted] = useState<string[]>([])
  const [error, setError] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setScanning(true)
    setError('')
    setExtracted([])

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      const base64 = dataUrl.split(',')[1]
      const mimeType = file.type || 'image/jpeg'

      const res = await fetch('/api/scan-prescription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType }),
      })

      const data = await res.json()
      if (!res.ok) {
        const detail = data?.detail ? `\n${String(data.detail).slice(0, 500)}` : ''
        throw new Error(`${data?.error ?? 'Erreur scan'}${detail}`)
      }

      const meds: string[] = data.medications ?? []
      setExtracted(meds)
      if (meds.length > 0) onExtracted(meds)
    } catch (e: any) {
      setError(e?.message ?? 'Erreur lors de l\'analyse de l\'ordonnance')
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="mt-4">
      <label className="inline-flex items-center gap-2 text-sm text-teal-100 cursor-pointer">
        📷 Scanner une ordonnance
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          disabled={scanning}
          className="hidden"
        />
      </label>
      {scanning && <p className="text-xs text-teal-200 mt-1">Analyse en cours…</p>}
      {error && <p className="text-xs text-rose-200 mt-1">{error}</p>}
      {extracted.length > 0 && (
        <p className="text-xs text-teal-200 mt-1">
          Détectés : {extracted.join(', ')}
        </p>
      )}
    </div>
  )
}
