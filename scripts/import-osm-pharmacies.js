const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

const OVERPASS_QUERY = `
[out:json][timeout:60];
area["ISO3166-1"="CI"][admin_level=2]->.searchArea;
(
  node["amenity"="pharmacy"](area.searchArea);
  way["amenity"="pharmacy"](area.searchArea);
);
out center tags;
`

const COMMUNES = [
  { name: 'Yopougon', lat: 5.3201, lng: -4.0696 },
  { name: 'Cocody', lat: 5.3462, lng: -3.9856 },
  { name: 'Marcory', lat: 5.3131, lng: -4.0070 },
  { name: 'Plateau', lat: 5.3205, lng: -4.0162 },
  { name: 'Treichville', lat: 5.3030, lng: -4.0080 },
  { name: 'Abobo', lat: 5.4106, lng: -4.0192 },
  { name: 'Adjamé', lat: 5.3589, lng: -4.0250 },
  { name: 'Koumassi', lat: 5.2910, lng: -3.9650 },
  { name: 'Port-Bouët', lat: 5.2700, lng: -3.9400 },
  { name: 'Bingerville', lat: 5.3570, lng: -3.8900 },
  { name: 'Bouaké', lat: 7.6900, lng: -5.0300 },
  { name: 'Yamoussoukro', lat: 6.8276, lng: -5.2893 },
  { name: 'San-Pédro', lat: 4.7500, lng: -6.6300 },
  { name: 'Korhogo', lat: 9.4500, lng: -5.6300 },
  { name: 'Daloa', lat: 6.8700, lng: -6.4500 },
]

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function normalizePhone(phone) {
  if (!phone) return null
  let cleaned = phone.replace(/[\s.-]/g, '')
  // Ensure +225 prefix
  if (cleaned.startsWith('00225')) cleaned = '+225' + cleaned.slice(5)
  else if (cleaned.startsWith('225') && !cleaned.startsWith('+')) cleaned = '+' + cleaned
  else if (!cleaned.startsWith('+')) cleaned = '+225' + cleaned
  return cleaned
}

function findNearestCommune(lat, lng) {
  let nearest = COMMUNES[0]
  let minDist = Infinity
  for (const c of COMMUNES) {
    const d = haversineKm(lat, lng, c.lat, c.lng)
    if (d < minDist) {
      minDist = d
      nearest = c
    }
  }
  return nearest.name
}

function normalizePharmacy(el) {
  const tags = el.tags || {}
  const osmId = `${el.type}/${el.id}`

  const name = tags.name || 'Pharmacie sans nom (À vérifier)'

  // Coordonnées
  let lat, lng
  if (el.type === 'node') {
    lat = el.lat
    lng = el.lon
  } else if (el.center) {
    lat = el.center.lat
    lng = el.center.lon
  }

  if (!lat || !lng) return null

  const phone = normalizePhone(tags.phone || tags['contact:phone'] || null)
  const whatsapp = normalizePhone(tags['contact:whatsapp'] || null)

  // Commune
  const cityFromTags = tags['addr:city'] || tags['addr:suburb'] || tags['addr:district']
  const commune = cityFromTags || findNearestCommune(lat, lng)

  const quartier = tags['addr:suburb'] || tags['addr:street'] || null

  const address = tags['addr:full'] || tags['addr:street'] || tags['addr:housenumber'] || 'Adresse non renseignée'

  return {
    osmId,
    name,
    address,
    commune,
    quartier,
    lat,
    lng,
    phone,
    whatsapp,
    isGarde: false,
    status: 'ouverte',
    verificationStatus: 'directory',
    subscriptionPlan: 'demo',
  }
}

async function main() {
  console.log('🔍 Récupération des pharmacies depuis OpenStreetMap...')

  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'PharmaDispoCI/1.0 (dev)' },
    body: `data=${encodeURIComponent(OVERPASS_QUERY)}`,
  })

  if (!res.ok) {
    throw new Error(`Overpass API error: ${res.status} ${res.statusText}`)
  }

  const data = await res.json()
  const elements = data.elements || []
  console.log(`✅ ${elements.length} éléments trouvés`)

  // Normalisation
  const pharmacies = elements
    .map(normalizePharmacy)
    .filter(Boolean)

  console.log(`📋 ${pharmacies.length} pharmacies valides après nettoyage`)

  // Répartition par commune
  const byCommune = {}
  for (const p of pharmacies) {
    byCommune[p.commune] = (byCommune[p.commune] || 0) + 1
  }
  console.log('\n📊 Répartition par commune :')
  Object.entries(byCommune)
    .sort((a, b) => b[1] - a[1])
    .forEach(([commune, count]) => {
      console.log(`   ${commune}: ${count}`)
    })

  // Upsert par lots de 100
  const BATCH_SIZE = 100
  let inserted = 0
  let updated = 0
  let errors = 0

  for (let i = 0; i < pharmacies.length; i += BATCH_SIZE) {
    const batch = pharmacies.slice(i, i + BATCH_SIZE)
    console.log(`\n📦 Traitement du lot ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(pharmacies.length / BATCH_SIZE)} (${batch.length} pharmacies)...`)

    for (const p of batch) {
      try {
        const existing = await prisma.pharmacy.findUnique({
          where: { osmId: p.osmId },
        })

        if (existing) {
          await prisma.pharmacy.update({
            where: { osmId: p.osmId },
            data: {
              name: p.name,
              address: p.address,
              commune: p.commune,
              quartier: p.quartier,
              lat: p.lat,
              lng: p.lng,
              phone: p.phone,
              whatsapp: p.whatsapp,
            },
          })
          updated++
        } else {
          await prisma.pharmacy.create({ data: p })
          inserted++
        }
      } catch (e) {
        errors++
        console.error(`   ❌ Erreur pour ${p.name}: ${e.message}`)
      }
    }
  }

  console.log(`\n✅ Import terminé :`)
  console.log(`   ${inserted} pharmacies insérées`)
  console.log(`   ${updated} pharmacies mises à jour`)
  console.log(`   ${errors} erreurs`)
  console.log(`   ${pharmacies.length} au total`)
}

main()
  .catch((e) => {
    console.error('❌ Erreur fatale:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
