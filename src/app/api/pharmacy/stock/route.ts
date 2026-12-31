import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

const schema = z.object({
  medicationId: z.string(),
  quantityStatus: z.enum(['en_stock', 'rupture', 'reserve']),
  priceFcfa: z.number().int().nonnegative().optional(),
})

export async function PATCH(req: Request) {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { medicationId, quantityStatus, priceFcfa } = schema.parse(body)

    if (!user.pharmacyId) {
      return NextResponse.json({ error: 'Aucune pharmacie liée à ce compte' }, { status: 400 })
    }

    const listing = await db.stockListing.upsert({
      where: {
        pharmacyId_medicationId: {
          pharmacyId: user.pharmacyId,
          medicationId,
        },
      },
      update: {
        quantityStatus,
        priceFcfa: priceFcfa ?? null,
        lastUpdated: new Date(),
        isActive: true,
      },
      create: {
        pharmacyId: user.pharmacyId,
        medicationId,
        quantityStatus,
        priceFcfa: priceFcfa ?? null,
        source: 'pharmacie',
      },
    })

    return NextResponse.json({ ok: true, listing })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
