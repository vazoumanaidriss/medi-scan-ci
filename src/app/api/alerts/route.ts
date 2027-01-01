import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { normalizeIvorianPhone } from '@/lib/validate'

const schema = z.object({
  phone: z.string().min(8, 'Numéro invalide'),
  medication: z.string().min(2, 'Médicament requis'),
  commune: z.string().min(2, 'Commune requise'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const { phone, medication, commune } = parsed.data
    const normPhone = normalizeIvorianPhone(phone)
    if (!normPhone) {
      return NextResponse.json(
        { error: 'Numéro ivoirien invalide (10 chiffres : 01/05/07/21/25/27 + 8 chiffres)' },
        { status: 400 }
      )
    }

    await db.stockAlert.create({
      data: { phone: normPhone, medication, commune },
    })

    console.log(`\n[ALERTE STOCK] ${phone} souhaite être alerté pour "${medication}" à ${commune}\n`)

    return NextResponse.json({ ok: true, message: 'Alerte enregistrée. Vous serez notifié dès qu\'une pharmacie ajoute ce médicament.' })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const medication = searchParams.get('medication')
  const commune = searchParams.get('commune')

  if (!medication || !commune) {
    return NextResponse.json({ error: 'Paramètres requis' }, { status: 400 })
  }

  const alerts = await db.stockAlert.findMany({
    where: { medication, commune, notified: false },
  })

  return NextResponse.json(alerts)
}
