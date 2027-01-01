import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { signToken, setSessionCookie } from '@/lib/auth'
import {
  normalizeIvorianPhone,
  isStrongPassword,
  isValidPlaceName,
  isValidAddress,
} from '@/lib/validate'

const schema = z.object({
  name: z.string().min(4, 'Nom de l’officine requis (min 4 caractères)'),
  address: z.string().min(5, 'Adresse/repère requis (min 5 caractères)'),
  commune: z.string().min(2, 'Commune requise'),
  quartier: z.string().optional(),
  phone: z.string().min(8, 'Téléphone requis'),
  whatsapp: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  pharmacistName: z.string().min(4, 'Nom du pharmacien requis (min 4 caractères)'),
  onpciNumber: z.string().min(1, 'Numéro d’inscription ONPCI requis'),
  insurances: z.array(z.string()).optional(),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Mot de passe faible (min 8 caractères)'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const data = parsed.data

    const phone = normalizeIvorianPhone(data.phone)
    if (!phone) {
      return NextResponse.json(
        { error: 'Téléphone ivoirien invalide (10 chiffres : 01/05/07/21/25/27 + 8 chiffres)' },
        { status: 400 }
      )
    }
    if (!isStrongPassword(data.password)) {
      return NextResponse.json(
        { error: 'Mot de passe fort requis (min 8 caractères : 1 majuscule, 1 minuscule, 1 chiffre)' },
        { status: 400 }
      )
    }
    if (!isValidPlaceName(data.name) || !isValidPlaceName(data.pharmacistName)) {
      return NextResponse.json(
        { error: "Nom d'officine/pharmacien invalide (mot trop générique ou répétitions)" },
        { status: 400 }
      )
    }
    if (!isValidAddress(data.address)) {
      return NextResponse.json({ error: 'Adresse/repère trop court' }, { status: 400 })
    }
    const onpci = String(data.onpciNumber).trim()
    if (!onpci || /^\d+$/.test(onpci) === false && onpci.length < 3) {
      return NextResponse.json({ error: 'Numéro ONPCI invalide' }, { status: 400 })
    }

    const hashed = await bcrypt.hash(data.password, 10)

    const { pharmacy, user } = await db.$transaction(async (tx) => {
      const pharmacy = await tx.pharmacy.create({
        data: {
          name: data.name,
          address: data.address,
          commune: data.commune,
          quartier: data.quartier ?? null,
          phone,
          whatsapp: data.whatsapp ?? null,
          lat: data.lat ?? null,
          lng: data.lng ?? null,
          onpciNumber: onpci,
          isGarde: false,
          status: 'fermee',
          verificationStatus: 'pending_verification',
        },
      })

      const user = await tx.user.create({
        data: {
          phone,
          email: data.email,
          password: hashed,
          name: data.pharmacistName,
          role: 'pharmacien',
          pharmacyId: pharmacy.id,
        },
      })

      return { pharmacy, user }
    })

    const token = await signToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
      pharmacyId: user.pharmacyId,
    })

    const res = NextResponse.json({
      ok: true,
      message: "Inscription enregistrée. Votre compte sera vérifié par l'équipe PharmaDispo CI (ONPCI inclus).",
      pharmacyId: pharmacy.id,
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
