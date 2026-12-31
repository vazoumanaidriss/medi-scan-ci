import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { listingId } = body

    if (!listingId) {
      return NextResponse.json({ error: 'listingId requis' }, { status: 400 })
    }

    // Incrémente le compteur de signalements
    await db.stockListing.update({
      where: { id: listingId },
      data: { reportCount: { increment: 1 } },
    })

    // Vérifie le nombre de signalements
    const listing = await db.stockListing.findUnique({ where: { id: listingId } })
    if (listing && listing.reportCount >= 3) {
      await db.stockListing.update({
        where: { id: listingId },
        data: { quantityStatus: 'a_verifier' },
      })
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
