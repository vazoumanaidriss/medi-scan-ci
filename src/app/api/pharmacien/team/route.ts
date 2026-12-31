import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pharmacyId = user.pharmacyId
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacie non liée' }, { status: 400 })
    }

    const members = await db.user.findMany({
      where: { pharmacyId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json(members)
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'pharmacien') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pharmacyId = user.pharmacyId
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacie non liée' }, { status: 400 })
    }

    const body = await req.json()
    const { phone, name } = body

    if (!phone || !name) {
      return NextResponse.json({ error: 'Téléphone et nom requis' }, { status: 400 })
    }

    // Vérifier que le téléphone n'existe pas déjà
    const existing = await db.user.findUnique({ where: { phone } })
    if (existing) {
      return NextResponse.json({ error: 'Ce numéro existe déjà' }, { status: 400 })
    }

    const member = await db.user.create({
      data: {
        phone,
        name,
        role: 'auxiliaire',
        pharmacyId,
      },
      select: {
        id: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json(member)
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'pharmacien') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pharmacyId = user.pharmacyId
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacie non liée' }, { status: 400 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID requis' }, { status: 400 })
    }

    // Ne pas se supprimer soi-même
    if (id === user.id) {
      return NextResponse.json({ error: 'Impossible de se supprimer soi-même' }, { status: 400 })
    }

    await db.user.delete({
      where: { id },
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
