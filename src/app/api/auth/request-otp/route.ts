import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'

const schema = z.object({
  phone: z.string().min(8, 'Numéro invalide'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { phone } = schema.parse(body)

    // Cherche ou crée l'utilisateur (patient par défaut)
    let user = await db.user.findUnique({ where: { phone } })
    if (!user) {
      user = await db.user.create({ data: { phone, role: 'patient' } })
    }

    // Génère un code OTP à 6 chiffres
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 min

    await db.verificationCode.create({
      data: { phone, code, expiresAt, userId: user.id },
    })

    // --- SIMULATION SMS (à remplacer par Twilio / Orange / MTN API en prod) ---
    console.log(`\n[OTP SIMULATION] À ${phone} : votre code MediScan CI est ${code}\n`)
    // -------------------------------------------------------------------------

    const response: { ok: boolean; message: string; devCode?: string } = {
      ok: true,
      message: process.env.NODE_ENV === 'production'
        ? 'Code envoyé par SMS.'
        : 'Code envoyé. En développement, il est affiché ci-dessous.',
    }

    if (process.env.NODE_ENV !== 'production') {
      response.devCode = code
    }

    return NextResponse.json(response)
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
