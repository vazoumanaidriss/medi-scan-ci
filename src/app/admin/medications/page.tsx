import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'

export default async function AdminMedications() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          Cette page est réservée aux administrateurs.
        </div>
      </main>
    )
  }

  const medications = await db.medication.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { listings: true } } },
  })

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Catalogue des médicaments</h1>
          <p className="text-slate-600">
            Gestion globale des médicaments (DCI, marques, dosages).
          </p>
        </div>
        <a href="/admin" className="text-teal-600 hover:underline">
          ← Retour
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500 border-b">
              <th className="p-3">Nom</th>
              <th className="p-3">DCI (INN)</th>
              <th className="p-3">Dosage</th>
              <th className="p-3">Forme</th>
              <th className="p-3">Groupe</th>
              <th className="p-3 text-center">Listings</th>
              <th className="p-3 text-center">Actif</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {medications.map((m) => (
              <tr key={m.id} className="text-slate-700">
                <td className="p-3 font-medium">{m.name}</td>
                <td className="p-3">{m.inn || '—'}</td>
                <td className="p-3">{m.dosage}</td>
                <td className="p-3">{m.form}</td>
                <td className="p-3">{m.group}</td>
                <td className="p-3 text-center">{m._count.listings}</td>
                <td className="p-3 text-center">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.active ? 'bg-teal-100 text-teal-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {m.active ? 'Actif' : 'Désactivé'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
