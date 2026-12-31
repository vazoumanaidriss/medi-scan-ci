import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import StockClient from '@/components/stock-client'

export default async function StockPage() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return null
  }

  let pharmacyId = user.pharmacyId
  let medications: any[] = []
  let listings: any[] = []

  if (pharmacyId) {
    const pharmacy = await db.pharmacy.findUnique({
      where: { id: pharmacyId },
      include: {
        listings: { include: { medication: true } },
      },
    })

    medications = await db.medication.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    })

    listings = (pharmacy?.listings ?? []).map((l) => ({
      id: l.id,
      medicationId: l.medicationId,
      quantityStatus: l.quantityStatus,
      priceFcfa: l.priceFcfa,
    }))
  }

  return (
    <StockClient
      medications={medications}
      listings={listings}
      pharmacyId={pharmacyId ?? ''}
    />
  )
}
