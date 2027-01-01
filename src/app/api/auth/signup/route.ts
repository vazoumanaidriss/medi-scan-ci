import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { signToken, setSessionCookie } from '@/lib/auth'

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court (6 caractères minimum)'),
  name: z.string().optional(),
  phone: z.string().min(8, 'Numéro invalide'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, password, name, phone } = schema.parse(body)

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Cet email est déjà utilisé' }, { status: 409 })
    }

    const existingPhone = await db.user.findUnique({ where: { phone } })
    if (existingPhone) {
      return NextResponse.json({ error: 'Ce numéro est déjà utilisé' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await db.user.create({
      data: {
        email,
        password: hashed,
        name: name || email.split('@')[0],
        phone,
        role: 'patient',
      },
    })

    const token = await signToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
      pharmacyId: user.pharmacyId,
    })

    const res = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, role: user.role },
    })
    res.cookies.set(setSessionCookie(token))
    return res
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
