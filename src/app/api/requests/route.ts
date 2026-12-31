import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'

const schema = z.object({
  pharmacyId: z.string(),
  medicationId: z.string().optional(),
  patientName: z.string().min(2),
  patientPhone: z.string().min(8),
  message: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { pharmacyId, medicationId, patientName, patientPhone, message } = schema.parse(body)

    const pharmacy = await db.pharmacy.findUnique({ where: { id: pharmacyId } })
    if (!pharmacy) {
      return NextResponse.json({ error: 'Pharmacie introuvable' }, { status: 404 })
    }

    const request = await db.request.create({
      data: {
        pharmacyId,
        medicationId: medicationId ?? null,
        patientName,
        patientPhone,
        message: message ?? null,
        status: 'envoyee',
        channel: 'app',
      },
    })

    // SIMULATION SMS/WhatsApp à la pharmacie (à remplacer par un vrai prestataire)
    console.log(`\n[NOTIFICATION SIMULÉE] ${pharmacy.name} — nouvelle demande: ${patientName} (${patientPhone}) — ${message ?? 'médicament spécifique'}\n`)

    return NextResponse.json({ ok: true, id: request.id })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET() {
  const requests = await db.request.findMany({
    include: { pharmacy: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })
  return NextResponse.json(requests)
}
