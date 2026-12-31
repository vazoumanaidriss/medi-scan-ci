import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const communes = [
  'Yopougon',
  'Cocody',
  'Marcory',
  'Plateau',
  'Treichville',
  'Abobo',
  'Adjamé',
  'Koumassi',
  'Port-Bouët',
  'Bingerville',
]

async function main() {
  const medications = [
    { name: 'Paracétamol', inn: 'Paracétamol', dosage: '500 mg', form: 'Comprimé', group: 'Analgésique' },
    { name: 'Ibuprofène', inn: 'Ibuprofène', dosage: '400 mg', form: 'Comprimé', group: 'Anti-inflammatoire' },
    { name: 'Amoxicilline', inn: 'Amoxicilline', dosage: '500 mg', form: 'Capsule', group: 'Antibiotique' },
    { name: 'Artemether-Lumefantrine', inn: 'Artemether-Lumefantrine', dosage: '20/120 mg', form: 'Comprimé', group: 'Antipaludique' },
    { name: 'Metformine', inn: 'Metformine', dosage: '500 mg', form: 'Comprimé', group: 'Antidiabétique' },
    { name: 'Amlodipine', inn: 'Amlodipine', dosage: '5 mg', form: 'Comprimé', group: 'Antihypertenseur' },
    { name: 'Insuline', inn: 'Insuline', dosage: '100 UI/mL', form: 'Seringue', group: 'Antidiabétique' },
    { name: 'Cortisone', inn: 'Cortisone', dosage: '10 mg', form: 'Comprimé', group: 'Corticoïde' },
    { name: 'Oméprazole', inn: 'Oméprazole', dosage: '20 mg', form: 'Gélule', group: 'Anti-ulcéreux' },
    { name: 'Artésunate', inn: 'Artésunate', dosage: '60 mg', form: 'Ampoule', group: 'Antipaludique' },
  ]

  const medIds: Record<string, string> = {}
  const synonymsMap: Record<string, string[]> = {
    'Paracétamol': ['paracetamol', 'paracétamol', 'doliprane', 'efferalgan'],
    'Ibuprofène': ['ibuprofene', 'ibuprofène', 'advil', 'nurofen'],
    'Amoxicilline': ['amoxiciline', 'amoxicilline', 'clamoxyl'],
    'Artemether-Lumefantrine': ['coartem', 'artemether', 'lumefantrine', 'artéméther', 'luméfantrine'],
    'Metformine': ['metformine', 'glucophage'],
    'Amlodipine': ['amlodipine', 'amlor'],
    'Insuline': ['insuline', 'humulin', 'lantus'],
    'Cortisone': ['cortisone', 'hydrocortisone'],
    "Oméprazole": ['omeprazole', 'oméprazole', 'mopral', 'inexium'],
    'Artésunate': ['artesunate', 'artésunate'],
  }

  for (const m of medications) {
    const created = await prisma.medication.upsert({
      where: { name: m.name },
      update: {},
      create: m,
    })
    medIds[m.name] = created.id

    // Synonymes
    for (const syn of synonymsMap[m.name] || []) {
      await prisma.medicationSynonym.upsert({
        where: { medicationId_synonym: { medicationId: created.id, synonym: syn } },
        update: {},
        create: { medicationId: created.id, synonym: syn },
      })
    }
  }

  const pharmacies = [
    { name: 'Pharmacie du Soleil', address: 'Rue Henri Bédié', commune: 'Yopougon', quartier: 'Dzantou', phone: '+225 07 00 00 00 01' },
    { name: 'Santé Plus Cocody', address: 'Avenue Félix Houphouët-Boigny', commune: 'Cocody', quartier: 'Riviera', phone: '+225 07 00 00 00 02' },
    { name: 'Pharma Marcory', address: "Boulevard de l'University", commune: 'Marcory', quartier: 'Marcory', phone: '+225 07 00 00 00 03' },
    { name: 'Pharma Plateau', address: 'Rue du Marché', commune: 'Plateau', quartier: 'Plateau', phone: '+225 07 00 00 00 04' },
    { name: 'Pharma Treichville', address: 'Avenue du Général de Gaulle', commune: 'Treichville', quartier: 'Treichville', phone: '+225 07 00 00 00 05' },
    { name: 'Pharmacie Abobo', address: 'Bouley Baya', commune: 'Abobo', quartier: 'Abobo', phone: '+225 07 00 00 00 06' },
    { name: 'Pharma Adjamé', address: 'Boulevard Louis Ichac', commune: 'Adjamé', quartier: 'Adjamé', phone: '+225 07 00 00 00 07' },
    { name: 'Pharma Koumassi', address: 'Rue Pogba', commune: 'Koumassi', quartier: 'Koumassi', phone: '+225 07 00 00 00 08' },
  ]

  const createdPharmacies = []
  for (const p of pharmacies) {
    const created = await prisma.pharmacy.upsert({
      where: { id: `pharmacy-${p.commune}-${p.quartier}` },
      update: {},
      create: {
        id: `pharmacy-${p.commune}-${p.quartier}`,
        name: p.name,
        address: p.address,
        commune: p.commune,
        quartier: p.quartier,
        phone: p.phone,
        isGarde: Math.random() > 0.4,
        status: Math.random() > 0.2 ? 'ouverte' : 'fermee',
      },
    })
    createdPharmacies.push(created)
  }

  for (const m of medications) {
    for (const ph of createdPharmacies) {
      const statusRoll = Math.random()
      if (statusRoll < 0.55) {
        await prisma.stockListing.upsert({
          where: {
            pharmacyId_medicationId: {
              pharmacyId: ph.id,
              medicationId: medIds[m.name],
            },
          },
          update: {},
          create: {
            pharmacyId: ph.id,
            medicationId: medIds[m.name],
            quantityStatus: statusRoll < 0.2 ? 'rupture' : 'en_stock',
            priceFcfa: Math.floor(Math.random() * 20000) + 1500,
            source: 'pharmacie',
          },
        })
      }
    }
  }

  // Utilisateurs de démonstration
  await prisma.user.upsert({
    where: { phone: '+225 07 00 00 00 00' },
    update: {},
    create: {
      phone: '+225 07 00 00 00 00',
      name: 'Pharmacien Démo',
      role: 'pharmacien',
      pharmacyId: createdPharmacies[0].id,
    },
  })
  await prisma.user.upsert({
    where: { phone: '+225 07 11 11 11 11' },
    update: {},
    create: {
      phone: '+225 07 11 11 11 11',
      name: 'Patient Démo',
      role: 'patient',
    },
  })
  await prisma.user.upsert({
    where: { phone: '+225 07 99 99 99 99' },
    update: {},
    create: {
      phone: '+225 07 99 99 99 99',
      name: 'Admin Démo',
      role: 'admin',
    },
  })

  // Coordonnées géographiques approximatives (Abidjan)
  const coords: Record<string, { lat: number; lng: number }> = {
    Yopougon: { lat: 5.3201, lng: -4.0696 },
    Cocody: { lat: 5.3462, lng: -3.9856 },
    Marcory: { lat: 5.3131, lng: -4.0070 },
    Plateau: { lat: 5.3205, lng: -4.0162 },
    Treichville: { lat: 5.3030, lng: -4.0080 },
    Abobo: { lat: 5.4106, lng: -4.0192 },
    Adjamé: { lat: 5.3589, lng: -4.0250 },
    Koumassi: { lat: 5.2910, lng: -3.9650 },
    'Port-Bouët': { lat: 5.2700, lng: -3.9400 },
    Bingerville: { lat: 5.3570, lng: -3.8900 },
  }
  for (const ph of createdPharmacies) {
    const c = coords[ph.commune]
    if (c) {
      await prisma.pharmacy.update({
        where: { id: ph.id },
        data: { lat: c.lat + (Math.random() - 0.5) * 0.02, lng: c.lng + (Math.random() - 0.5) * 0.02 },
      })
    }
  }

  console.log(`Seed terminé : ${medications.length} médicaments, ${createdPharmacies.length} pharmacies, stocks aléatoires, 2 utilisateurs.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
