const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Re-use the Overpass import logic
require('./import-osm-pharmacies.js')

// But we also need to insert 50 medications. Let's do it separately.
// Actually, import-osm-pharmacies.js runs main() on require. We need a combined script.

// Let's just re-implement here to avoid double execution.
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
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function normalizePhone(phone) {
  if (!phone) return null
  let cleaned = phone.replace(/[\s.-]/g, '')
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
    if (d < minDist) { minDist = d; nearest = c }
  }
  return nearest.name
}

const MEDICATIONS = [
  { name: 'Paracétamol', inn: 'Paracétamol', dosage: '500 mg', form: 'Comprimé', group: 'Analgésique' },
  { name: 'Ibuprofène', inn: 'Ibuprofène', dosage: '400 mg', form: 'Comprimé', group: 'Anti-inflammatoire' },
  { name: 'Amoxicilline', inn: 'Amoxicilline', dosage: '500 mg', form: 'Capsule', group: 'Antibiotique' },
  { name: 'Artéméther-Luméfantrine', inn: 'Artemether-Lumefantrine', dosage: '20/120 mg', form: 'Comprimé', group: 'Antipaludique' },
  { name: 'Métronidazole', inn: 'Metronidazole', dosage: '500 mg', form: 'Comprimé', group: 'Antibiotique' },
  { name: 'Metformine', inn: 'Metformine', dosage: '500 mg', form: 'Comprimé', group: 'Antidiabétique' },
  { name: 'Insuline', inn: 'Insuline', dosage: '100 UI/mL', form: 'Seringue', group: 'Antidiabétique' },
  { name: 'Amlodipine', inn: 'Amlodipine', dosage: '5 mg', form: 'Comprimé', group: 'Antihypertenseur' },
  { name: 'Oméprazole', inn: 'Omeprazole', dosage: '20 mg', form: 'Gélule', group: 'Anti-ulcéreux' },
  { name: 'Cotrimoxazole', inn: 'Sulfamethoxazole-Trimethoprime', dosage: '400/80 mg', form: 'Comprimé', group: 'Antibiotique' },
  { name: 'Artésunate', inn: 'Artesunate', dosage: '60 mg', form: 'Ampoule', group: 'Antipaludique' },
  { name: 'Quinine', inn: 'Quinine', dosage: '300 mg', form: 'Comprimé', group: 'Antipaludique' },
  { name: 'Azithromycine', inn: 'Azithromycin', dosage: '250 mg', form: 'Comprimé', group: 'Antibiotique' },
  { name: 'Ciprofloxacine', inn: 'Ciprofloxacin', dosage: '500 mg', form: 'Comprimé', group: 'Antibiotique' },
  { name: 'Doxycycline', inn: 'Doxycycline', dosage: '100 mg', form: 'Gélule', group: 'Antibiotique' },
  { name: 'Fluconazole', inn: 'Fluconazole', dosage: '150 mg', form: 'Gélule', group: 'Antifongique' },
  { name: 'Albendazole', inn: 'Albendazole', dosage: '400 mg', form: 'Comprimé', group: 'Anthelminthique' },
  { name: 'Mebendazole', inn: 'Mebendazole', dosage: '100 mg', form: 'Comprimé', group: 'Anthelminthique' },
  { name: 'Loratadine', inn: 'Loratadine', dosage: '10 mg', form: 'Comprimé', group: 'Antihistaminique' },
  { name: 'Chlorphéniramine', inn: 'Chlorpheniramine', dosage: '4 mg', form: 'Comprimé', group: 'Antihistaminique' },
  { name: 'Salbutamol', inn: 'Salbutamol', dosage: '100 µg', form: 'Inhalateur', group: 'Bronchodilatateur' },
  { name: 'Prednisolone', inn: 'Prednisolone', dosage: '5 mg', form: 'Comprimé', group: 'Corticoïde' },
  { name: 'Hydrocortisone', inn: 'Hydrocortisone', dosage: '10 mg', form: 'Comprimé', group: 'Corticoïde' },
  { name: 'Dexaméthasone', inn: 'Dexamethasone', dosage: '0.5 mg', form: 'Comprimé', group: 'Corticoïde' },
  { name: 'Furosémide', inn: 'Furosemide', dosage: '40 mg', form: 'Comprimé', group: 'Diurétique' },
  { name: 'Enalapril', inn: 'Enalapril', dosage: '10 mg', form: 'Comprimé', group: 'Antihypertenseur' },
  { name: 'Losartan', inn: 'Losartan', dosage: '50 mg', form: 'Comprimé', group: 'Antihypertenseur' },
  { name: 'Aténolol', inn: 'Atenolol', dosage: '50 mg', form: 'Comprimé', group: 'Antihypertenseur' },
  { name: 'Hydrochlorothiazide', inn: 'Hydrochlorothiazide', dosage: '25 mg', form: 'Comprimé', group: 'Diurétique' },
  { name: 'Glibenclamide', inn: 'Glibenclamide', dosage: '5 mg', form: 'Comprimé', group: 'Antidiabétique' },
  { name: 'Gliclazide', inn: 'Gliclazide', dosage: '80 mg', form: 'Comprimé', group: 'Antidiabétique' },
  { name: 'Insuline NPH', inn: 'Insuline NPH', dosage: '100 UI/mL', form: 'Flacon', group: 'Antidiabétique' },
  { name: 'Ranitidine', inn: 'Ranitidine', dosage: '150 mg', form: 'Comprimé', group: 'Anti-ulcéreux' },
  { name: 'Cimétidine', inn: 'Cimetidine', dosage: '400 mg', form: 'Comprimé', group: 'Anti-ulcéreux' },
  { name: 'Domperidone', inn: 'Domperidone', dosage: '10 mg', form: 'Comprimé', group: 'Antiémétique' },
  { name: 'Métoclopramide', inn: 'Metoclopramide', dosage: '10 mg', form: 'Comprimé', group: 'Antiémétique' },
  { name: 'Tramadol', inn: 'Tramadol', dosage: '50 mg', form: 'Gélule', group: 'Antalgique' },
  { name: 'Codéine', inn: 'Codeine', dosage: '30 mg', form: 'Comprimé', group: 'Antalgique' },
  { name: 'Diazépam', inn: 'Diazepam', dosage: '5 mg', form: 'Comprimé', group: 'Anxiolytique' },
  { name: 'Phénobarbital', inn: 'Phenobarbital', dosage: '100 mg', form: 'Comprimé', group: 'Anticonvulsivant' },
  { name: 'Carbamazépine', inn: 'Carbamazepine', dosage: '200 mg', form: 'Comprimé', group: 'Anticonvulsivant' },
  { name: 'Acide acétylsalicylique', inn: 'Aspirin', dosage: '100 mg', form: 'Comprimé', group: 'Antiagrégant' },
  { name: 'Clopidogrel', inn: 'Clopidogrel', dosage: '75 mg', form: 'Comprimé', group: 'Antiagrégant' },
  { name: 'Warfarine', inn: 'Warfarin', dosage: '5 mg', form: 'Comprimé', group: 'Anticoagulant' },
  { name: 'Héparine', inn: 'Heparin', dosage: '5000 UI', form: 'Ampoule', group: 'Anticoagulant' },
  { name: 'Fer', inn: 'Fer', dosage: '65 mg', form: 'Comprimé', group: 'Antianémique' },
  { name: 'Acide folique', inn: 'Folic Acid', dosage: '5 mg', form: 'Comprimé', group: 'Antianémique' },
  { name: 'Vitamine B12', inn: 'Cyanocobalamin', dosage: '1000 µg', form: 'Ampoule', group: 'Vitamine' },
  { name: 'Vitamine C', inn: 'Ascorbic Acid', dosage: '500 mg', form: 'Comprimé', group: 'Vitamine' },
  { name: 'Zinc', inn: 'Zinc', dosage: '20 mg', form: 'Comprimé', group: 'Supplément' },
]

async function main() {
  console.log('🔍 Import des pharmacies OSM...')

  let res
  try {
    res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(OVERPASS_QUERY)}`,
    })
  } catch (e) {
    console.error('❌ Erreur réseau Overpass:', e.message)
    res = null
  }

  if (res && res.ok) {
    const data = await res.json()
    const elements = data.elements || []
    console.log(`✅ ${elements.length} éléments trouvés`)

    let inserted = 0, updated = 0, errors = 0
    for (const el of elements) {
      const tags = el.tags || {}
      const osmId = `${el.type}/${el.id}`
      let lat, lng
      if (el.type === 'node') { lat = el.lat; lng = el.lon }
      else if (el.center) { lat = el.center.lat; lng = el.center.lon }
      if (!lat || !lng) continue

      const name = tags.name || 'Pharmacie sans nom (À vérifier)'
      const phone = normalizePhone(tags.phone || tags['contact:phone'] || null)
      const whatsapp = normalizePhone(tags['contact:whatsapp'] || null)
      const cityFromTags = tags['addr:city'] || tags['addr:suburb'] || tags['addr:district']
      const commune = cityFromTags || findNearestCommune(lat, lng)
      const quartier = tags['addr:suburb'] || tags['addr:street'] || null
      const address = tags['addr:full'] || tags['addr:street'] || tags['addr:housenumber'] || 'Adresse non renseignée'

      try {
        const existing = await prisma.pharmacy.findUnique({ where: { osmId } })
        if (existing) {
          await prisma.pharmacy.update({
            where: { osmId },
            data: { name, address, commune, quartier, lat, lng, phone, whatsapp },
          })
          updated++
        } else {
          await prisma.pharmacy.create({
            data: { osmId, name, address, commune, quartier, lat, lng, phone, whatsapp, isGarde: false, status: 'fermee', verificationStatus: 'directory', subscriptionPlan: 'demo' },
          })
          inserted++
        }
      } catch (e) {
        errors++
        console.error(`   ❌ Erreur pour ${name}: ${e.message}`)
      }
    }
    console.log(`✅ Pharmacies: ${inserted} insérées, ${updated} mises à jour, ${errors} erreurs`)
  } else {
    console.log('⚠️ Overpass non disponible, on saute l\'import OSM.')
  }

  console.log('📦 Insertion des 50 médicaments...')
  for (const m of MEDICATIONS) {
    await prisma.medication.upsert({
      where: { name: m.name },
      update: {},
      create: m,
    })
  }
  console.log(`✅ ${MEDICATIONS.length} médicaments insérés/mis à jour`)

  console.log('✅ Seed terminé.')
}

main()
  .catch((e) => { console.error('❌ Erreur fatale:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
