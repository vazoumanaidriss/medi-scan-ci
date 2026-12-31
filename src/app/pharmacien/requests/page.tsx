import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export default async function PharmacienRequests() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'pharmacien' && user.role !== 'admin')) {
    return null
  }

  const requests = await db.request.findMany({
    where: user.pharmacyId ? { pharmacyId: user.pharmacyId } : {},
    orderBy: { createdAt: 'desc' },
    include: { pharmacy: true },
  })

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Demandes reçues</h1>
      {requests.length === 0 ? (
        <p className="text-slate-500">Aucune demande pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl shadow-sm border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  {r.patientName} · {r.patientPhone}
                </p>
                <p className="text-sm text-slate-600">{r.message ?? 'Demande de stock'}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(r.createdAt).toLocaleString('fr-FR')} · {r.status}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await fetch('/api/requests/status', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: r.id, status: 'acceptee' }),
                    })
                    window.location.reload()
                  }}
                  className="bg-teal-600 text-white text-xs px-3 py-2 rounded-lg"
                >
                  Accepter
                </button>
                <button
                  onClick={async () => {
                    await fetch('/api/requests/status', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: r.id, status: 'refusee' }),
                    })
                    window.location.reload()
                  }}
                  className="border text-xs px-3 py-2 rounded-lg"
                >
                  Refuser
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
