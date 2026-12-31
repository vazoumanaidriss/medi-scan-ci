import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const pharmacyId = user.pharmacyId
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacie non liée au compte' }, { status: 400 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Fichier CSV requis' }, { status: 400 })
    }

    const text = await file.text()
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)

    if (lines.length < 2) {
      return NextResponse.json({ error: 'Fichier vide ou sans données' }, { status: 400 })
    }

    // En-tête attendu : Nom_Produit,Code_CIP,Prix_FCFA,Quantite_ou_Statut
    const header = parseCSVLine(lines[0])
    const headerLower = header.map((h) => h.toLowerCase())
    const colName = headerLower.findIndex((h) => h.includes('nom_produit') || h === 'nom')
    const colCip = headerLower.findIndex((h) => h.includes('cip') || h === 'code')
    const colPrice = headerLower.findIndex((h) => h.includes('prix') || h.includes('fcfa'))
    const colStatus = headerLower.findIndex(
      (h) => h.includes('quantite') || h.includes('statut') || h.includes('qte')
    )

    if (colName === -1) {
      return NextResponse.json(
        { error: 'Colonne "Nom_Produit" non trouvée dans le CSV' },
        { status: 400 }
      )
    }

    let updated = 0
    let created = 0
    let errors = 0
    const errorsList: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i])
      const medicationName = cols[colName]
      const priceStr = colPrice >= 0 ? cols[colPrice] : ''
      const statusStr = colStatus >= 0 ? cols[colStatus] : ''

      if (!medicationName) {
        errors++
        continue
      }

      try {
        const medication = await db.medication.findFirst({
          where: { name: { contains: medicationName, mode: 'insensitive' } },
        })

        if (!medication) {
          errors++
          errorsList.push(`Ligne ${i + 1}: médicament "${medicationName}" non trouvé`)
          continue
        }

        const priceFcfa = colPrice >= 0 ? parseInt(priceStr.replace(/[^\d]/g, ''), 10) || null : null
        const quantityStatus: 'en_stock' | 'rupture' | 'reserve' =
          statusStr.toLowerCase().includes('rupture') ||
          statusStr.toLowerCase() === '0'
            ? 'rupture'
            : statusStr.toLowerCase().includes('reserve')
            ? 'reserve'
            : 'en_stock'

        await db.stockListing.upsert({
          where: {
            pharmacyId_medicationId: {
              pharmacyId,
              medicationId: medication.id,
            },
          },
          update: {
            quantityStatus,
            priceFcfa,
            lastUpdated: new Date(),
          },
          create: {
            pharmacyId,
            medicationId: medication.id,
            quantityStatus,
            priceFcfa,
            source: 'import_csv',
            lastUpdated: new Date(),
          },
        })

        if (updated === 0 && created === 0) {
          // Just tracking
        }
        updated++
      } catch {
        errors++
        errorsList.push(`Ligne ${i + 1}: erreur`)
      }
    }

    return NextResponse.json({
      ok: true,
      updated,
      created: 0,
      errors,
      errorsList: errorsList.slice(0, 10),
    })
  } catch (e) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
