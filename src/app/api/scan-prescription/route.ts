import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

// Ordre de tentative : modèle préféré (env) puis fallbacks
const MODEL_CHAIN = [
  process.env.GEMINI_MODEL,
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-1.5-flash',
].filter(Boolean) as string[]

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { image, mimeType } = body as { image?: string; mimeType?: string }

    if (!image) {
      return NextResponse.json({ error: 'image requise (base64)' }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY manquante sur Vercel' }, { status: 500 })
    }

    const mt = mimeType || 'image/jpeg'

    const prompt =
      "Tu es un pharmacien expert. Lis cette ordonnance médicale et extrais UNIQUEMENT les noms des médicaments prescrits (pas les dosages, pas les instructions). Réponds UNIQUEMENT avec un tableau JSON de chaînes de caractères, par exemple: [\"Paracétamol\", \"Amoxicilline\"]. Aucun texte autour."

    let lastError = ''
    let lastStatus = 502

    for (const model of MODEL_CHAIN) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mt, data: image } }] }],
          generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]'
        let medications: string[] = []
        try {
          const parsed = JSON.parse(text)
          if (Array.isArray(parsed)) medications = parsed.filter((x: any) => typeof x === 'string')
        } catch {
          const m = text.match(/\[[\s\S]*\]/)
          if (m) {
            try {
              const parsed = JSON.parse(m[0])
              if (Array.isArray(parsed)) medications = parsed.filter((x: any) => typeof x === 'string')
            } catch {}
          }
        }
        return NextResponse.json({ medications, model })
      }

      const errText = await res.text()
      lastError = errText.slice(0, 2000)
      lastStatus = res.status

      // Si 404 (modèle absent) ou 503 (surcharge), on essaie le suivant
      if (res.status !== 404 && res.status !== 503) break
    }

    return NextResponse.json(
      { error: 'Gemini erreur', detail: lastError, status: lastStatus, modelsTried: MODEL_CHAIN },
      { status: 502 }
    )
  } catch (e: any) {
    return NextResponse.json({ error: 'Erreur serveur', detail: String(e?.message ?? e) }, { status: 500 })
  }
}
