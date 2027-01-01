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
    const provider = process.env.SMS_PROVIDER || 'demo'
    const isProduction = process.env.NODE_ENV === 'production'

    // En production avec un vrai SMS, on ne renvoie pas le code au client
    const showDevCode = !isProduction || provider === 'demo'

    if (!smsResult.ok && isProduction && provider !== 'demo') {
      return NextResponse.json(
        { error: 'Impossible d\'envoyer le code SMS. Contactez l\'administration.' },
        { status: 502 }
      )
    }

    console.log(`\n[OTP] À ${phone} : ${code} (provider: ${provider})\n`)
    // ---------------------------------------------------------

    const response: { ok: boolean; message: string; devCode?: string } = {
      ok: true,
      message: isProduction && provider !== 'demo'
        ? 'Code envoyé par SMS.'
        : 'Code généré. En mode démo, il est affiché ci-dessous.',
    }

    if (showDevCode) {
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
