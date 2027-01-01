'use client'

import { useState } from 'react'

type Member = {
  id: string
  phone: string
  name: string | null
  role: string
  createdAt: string
}

export default function TeamMembersTable({ members }: { members: Member[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)

  async function remove(id: string, label: string) {
    if (!confirm(`Supprimer le compte ${label} ?`)) return
    setDeleting(id)
    try {
      await fetch(`/api/pharmacien/team?id=${id}`, { method: 'DELETE' })
      window.location.reload()
    } catch {
      alert('Erreur lors de la suppression')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm min-w-[500px]">
        <thead>
          <tr className="text-left text-slate-500 border-b">
            <th className="pb-3">Nom</th>
            <th className="pb-3">Téléphone</th>
            <th className="pb-3">Rôle</th>
            <th className="pb-3">Créé le</th>
            <th className="pb-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {members.map((m) => (
            <tr key={m.id} className="text-slate-700">
              <td className="py-3 font-medium">{m.name || '—'}</td>
              <td className="py-3">{m.phone}</td>
              <td className="py-3">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    m.role === 'pharmacien'
                      ? 'bg-teal-100 text-teal-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
                </span>
              </td>
              <td className="py-3 text-xs text-slate-500">
                {new Date(m.createdAt).toLocaleDateString('fr-FR')}
              </td>
              <td className="py-3 text-right">
                {m.role !== 'pharmacien' && (
                  <button
                    onClick={() => remove(m.id, m.name || m.phone)}
                    disabled={deleting === m.id}
                    className="text-xs text-rose-600 hover:underline disabled:opacity-60"
                  >
                    {deleting === m.id ? '…' : 'Supprimer'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
