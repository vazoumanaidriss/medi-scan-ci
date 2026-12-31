'use client'

import { useState } from 'react'

const DEMO_MEDICATIONS = [
  'Paracétamol',
  'Amoxicilline',
  'Ibuprofène',
  'Artemether-Lumefantrine',
  'Metformine',
]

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
      // --- SIMULATION OCR (à remplacer par Google Vision / AWS Textract / Tesseract.js) ---
      await new Promise((r) => setTimeout(r, 1500))

      // Extrait des noms de médicaments depuis le nom du fichier ou renvoie une démo
      const names = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9éèêàâôûç\s-]/g, ' ')
        .split(/[\s\-_]+/)
        .filter(Boolean)

      const found = names.filter((n) =>
        DEMO_MEDICATIONS.some((m) => m.toLowerCase().includes(n.toLowerCase()))
      )

      const result = found.length > 0 ? found : DEMO_MEDICATIONS.slice(0, 3)
      setExtracted(result)
      onExtracted(result)
    } catch {
      setError('Erreur lors de l\'analyse de l\'ordonnance')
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
          className="hidden"
        />
      </label>

      {scanning && (
        <p className="text-xs text-teal-200 mt-2 animate-pulse">
          Analyse de l'ordonnance en cours…
        </p>
      )}

      {extracted.length > 0 && (
        <div className="mt-2 p-3 bg-teal-800/50 rounded-lg text-sm">
          <p className="font-medium text-teal-100 mb-1">Médicaments détectés :</p>
          <ul className="text-teal-200 text-xs space-y-1">
            {extracted.map((m) => (
              <li key={m}>• {m}</li>
            ))}
          </ul>
          <p className="text-xs text-teal-300 mt-2">
            (Mode démo — l'OCR réel nécessite une API externe)
          </p>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-300 mt-2">{error}</p>
      )}
    </div>
  )
}
