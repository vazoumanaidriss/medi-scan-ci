import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pharmacyId = user.pharmacyId
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacie non liée' }, { status: 400 })
    }

    const body = await req.json()
    const { isGarde, gardeUntil } = body

    // Si désactivation
    if (!isGarde) {
      await db.pharmacy.update({
        where: { id: pharmacyId },
        data: { isGarde: false, gardeUntil: null },
      })
      return NextResponse.json({ ok: true })
    }

    // Si activation : date de fin par défaut = samedi suivant 08h00
    let endDate: Date | null = null
    if (gardeUntil) {
      endDate = new Date(gardeUntil)
    } else {
      // Samedi suivant à 08h00
      const now = new Date()
      const daysUntilSaturday = (6 - now.getDay() + 7) % 7 || 7
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday, 8, 0, 0, 0)
    }

    await db.pharmacy.update({
      where: { id: pharmacyId },
      data: { isGarde: true, gardeUntil: endDate },
    })

    return NextResponse.json({ ok: true, gardeUntil: endDate })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
