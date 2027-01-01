import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['admin', 'super_admin'].includes(String(user.role).toLowerCase())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { pharmacyId, action } = body // action: 'active' | 'suspended'

    if (!pharmacyId) {
      return NextResponse.json({ error: 'pharmacyId requis' }, { status: 400 })
    }
    if (action !== 'active' && action !== 'suspended') {
      return NextResponse.json({ error: 'action invalide' }, { status: 400 })
    }

    await db.pharmacy.update({
      where: { id: pharmacyId },
      data: { verificationStatus: action },
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
