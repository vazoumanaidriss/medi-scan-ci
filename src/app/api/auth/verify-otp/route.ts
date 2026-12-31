import { NextResponse } from 'next/server'
import { z } from 'zod'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import { signToken, setSessionCookie } from '@/lib/auth'

const schema = z.object({
  phone: z.string().min(8),
  code: z.string().length(6),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { phone, code } = schema.parse(body)

    const verification = await db.verificationCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!verification) {
      return NextResponse.json({ error: 'Code invalide ou expiré' }, { status: 400 })
    }

    // Marque le code comme utilisé
    await db.verificationCode.update({
      where: { id: verification.id },
      data: { used: true },
    })

    // Récupère ou crée l'utilisateur
    let user = await db.user.findUnique({ where: { phone } })
    if (!user) {
      user = await db.user.create({ data: { phone, role: 'patient' } })
    }

    // Crée le jeton de session
    const token = await signToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
      pharmacyId: user.pharmacyId,
    })

    const cookieStore = await cookies()
    cookieStore.set(setSessionCookie(token))

    return NextResponse.json({
      ok: true,
      user: { id: user.id, phone: user.phone, role: user.role, pharmacyId: user.pharmacyId },
    })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
