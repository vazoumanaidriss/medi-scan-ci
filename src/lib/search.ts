import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

// Recherche tolérante aux accents et à la casse via PostgreSQL unaccent + ILIKE.
export async function searchMedicationsAccentTolerant(
  terms: string[],
  commune?: string,
  take = 50,
): Promise<any[]> {
  if (terms.length === 0) return []

  const conditions = terms.map((term) => {
    const t = term.trim()
    return Prisma.sql`
      (
        unaccent(LOWER(m.name)) ILIKE unaccent(LOWER(${t + '%'}))
        OR unaccent(LOWER(m.inn)) ILIKE unaccent(LOWER(${t + '%'}))
        OR EXISTS (
          SELECT 1 FROM "MedicationSynonym" ms
          WHERE ms."medicationId" = m.id
            AND unaccent(LOWER(ms.synonym)) ILIKE unaccent(LOWER(${t + '%'}))
        )
      )
    `
  })

  const communeSql = commune ? Prisma.sql`AND p."commune" = ${commune}` : Prisma.sql``

  const rows: any[] = await db.$queryRaw`
    SELECT m.id, m.name, m."dosage" AS "dosage", m.form, m."group" AS "group",
           COALESCE(JSON_AGG(
             JSON_BUILD_OBJECT(
               'id', l.id,
               'quantityStatus', l."quantityStatus",
               'priceFcfa', l."priceFcfa",
               'lastUpdated', l."lastUpdated",
               'pharmacy', json_build_object(
                 'id', p.id,
                 'name', p.name,
                 'address', p.address,
                 'commune', p.commune,
                 'quartier', p.quartier,
                 'phone', p.phone,
                 'whatsapp', p.whatsapp,
                 'lat', p.lat,
                 'lng', p.lng,
                 'isGarde', p."isGarde",
                 'status', p.status
               )
             )
           ), '[]'::json) AS listings
    FROM "Medication" m
    INNER JOIN "StockListing" l ON l."medicationId" = m.id AND l."isActive" = true
    INNER JOIN "Pharmacy" p ON p.id = l."pharmacyId"
    WHERE (${Prisma.join(conditions, ' OR ')})
      AND p."verificationStatus" IN ('active','directory')
      ${communeSql}
    GROUP BY m.id, m."dosage", m.form, m."group"
    ORDER BY m.name
    LIMIT ${take}
  `

  return rows.map((r) => ({
    ...r,
    listings: Array.isArray(r.listings) ? r.listings : [],
  }))
}
