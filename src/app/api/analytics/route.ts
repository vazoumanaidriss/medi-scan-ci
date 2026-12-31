import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const schema = {
  pharmacyId: (v: unknown) => typeof v === 'string' && v.length > 0,
  eventType: (v: unknown) => typeof v === 'string' && ['call', 'whatsapp', 'maps', 'search'].includes(v as string),
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { pharmacyId, eventType, medication, commune } = body

    if (!schema.pharmacyId(pharmacyId) || !schema.eventType(eventType)) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 })
    }

    await db.analyticsEvent.create({
      data: {
        pharmacyId,
        eventType,
        medication: medication || null,
        commune: commune || null,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
