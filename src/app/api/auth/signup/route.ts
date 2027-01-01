import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { signToken, setSessionCookie } from '@/lib/auth'
import { normalizeIvorianPhone, isStrongPassword } from '@/lib/validate'

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Mot de passe faible (min 8 caractères)'),
  name: z.string().optional(),
  phone: z.string().min(8, 'Numéro invalide'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const { email, password, name, phone } = parsed.data

    const normPhone = normalizeIvorianPhone(phone)
    if (!normPhone) {
      return NextResponse.json(
        { error: 'Numéro ivoirien invalide (10 chiffres : 01/05/07/21/25/27 + 8 chiffres)' },
        { status: 400 }
      )
    }
    if (!isStrongPassword(password)) {
      return NextResponse.json(
        { error: 'Mot de passe fort requis (min 8 caractères : 1 majuscule, 1 minuscule, 1 chiffre)' },
        { status: 400 }
      )
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) return NextResponse.json({ error: 'Cet email est déjà utilisé' }, { status: 409 })

    const existingPhone = await db.user.findUnique({ where: { phone: normPhone } })
    if (existingPhone) return NextResponse.json({ error: 'Ce numéro est déjà utilisé' }, { status: 409 })

    const hashed = await bcrypt.hash(password, 10)

    const user = await db.user.create({
      data: {
        email,
        password: hashed,
        name: name || email.split('@')[0],
        phone: normPhone,
        role: 'patient',
      },
    })

    const token = await signToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
      pharmacyId: user.pharmacyId,
    })

    const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } })
    res.cookies.set(setSessionCookie(token))
    return res
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
