import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { sendOtpSms } from '@/lib/sms'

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

    // --- ENVOI SMS (Twilio / Orange / MTN / Moov / démo) ---
    const smsResult = await sendOtpSms(phone, code)
    console.log(`\n[OTP] À ${phone} : ${code} (provider: ${process.env.SMS_PROVIDER || 'demo'})\n`)
    // ---------------------------------------------------------

    const response: { ok: boolean; message: string; devCode?: string } = {
      ok: true,
      message: smsResult.ok
        ? 'Code envoyé par SMS.'
        : `Code généré. Erreur SMS : ${smsResult.error ?? 'inconnue'}`,
      devCode: code,
    }

    return NextResponse.json(response)
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
