import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

const schema = z.object({
  name: z.string().min(2, 'Nom requis'),
  address: z.string().min(5, 'Adresse requise'),
  commune: z.string().min(2, 'Commune requise'),
  quartier: z.string().optional(),
  phone: z.string().min(8, 'Téléphone requis'),
  whatsapp: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  pharmacistName: z.string().min(2, 'Nom du pharmacien requis'),
  onpciNumber: z.string().optional(),
  insurances: z.array(z.string()).optional(),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court (6 caractères minimum)'),
})

export async function POST(req: Request) {
  try {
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

    const hashed = await bcrypt.hash(data.password, 10)

    // Créer l'utilisateur pharmacien lié
    await db.user.create({
      data: {
        phone: data.phone,
        email: data.email,
        password: hashed,
        name: data.pharmacistName,
        role: 'pharmacien',
        pharmacyId: pharmacy.id,
      },
    })

    return NextResponse.json({
      ok: true,
      message: 'Inscription enregistrée. Votre compte sera vérifié par l\'équipe MediScan CI.',
      pharmacyId: pharmacy.id,
    })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
