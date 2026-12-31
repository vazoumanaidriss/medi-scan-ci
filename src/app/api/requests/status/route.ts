import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, status } = body

    if (!id || !['envoyee', 'acceptee', 'refusee'].includes(status)) {
      return NextResponse.json({ error: 'Données invalides' }, { status: 400 })
    }

    const request = await db.request.update({
      where: { id },
      data: { status },
    })

    if (!request) {
      return NextResponse.json({ error: 'Demande introuvable' }, { status: 404 })
    }
    return NextResponse.json({ ok: true, request })
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
