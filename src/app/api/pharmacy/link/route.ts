import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

const schema = z.object({
  name: z.string().min(2, 'Nom requis'),
  address: z.string().min(5, 'Adresse requise'),
  commune: z.string().min(2, 'Commune requise'),
  quartier: z.string().optional(),
  phone: z.string().min(8, 'Téléphone requis'),
  whatsapp: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  onpciNumber: z.string().optional(),
  insurances: z.array(z.string()).optional(),
})

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    if (user.role === 'admin' || user.role === 'super_admin')
      return NextResponse.json({ error: 'Un administrateur ne peut pas créer d\'officine' }, { status: 400 })

    if (user.pharmacyId) {
      return NextResponse.json({ error: 'Vous avez déjà une pharmacie liée' }, { status: 409 })
    }

    const body = await req.json()
    const data = schema.parse(body)

    const pharmacy = await db.pharmacy.create({
      data: {
        name: data.name,
        address: data.address,
        commune: data.commune,
        quartier: data.quartier ?? null,
        phone: data.phone,
        whatsapp: data.whatsapp ?? null,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
        isGarde: false,
        status: 'fermee',
        verificationStatus: 'pending_verification',
      },
    })

    const updated = await db.user.update({
      where: { id: user.id },
      data: { pharmacyId: pharmacy.id, role: 'pharmacien' },
    })

    return NextResponse.json({ ok: true, pharmacyId: pharmacy.id, role: updated.role })
  } catch (e: any) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
