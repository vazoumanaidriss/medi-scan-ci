'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function VerifyPage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'info' | 'success' | 'error' }>({ text: '', type: 'info' })

  const phone = sessionStorage.getItem('ms_phone') || ''

  async function verify(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: 'info' })

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage({ text: data.error || 'Échec de la vérification', type: 'error' })
        return
      }

      setMessage({ text: 'Connexion réussie', type: 'success' })
      sessionStorage.removeItem('ms_phone')

      // Redirection selon rôle
      setTimeout(() => {
        if (data.user.role === 'pharmacien' || data.user.role === 'admin') {
          router.push('/pharmacien/dashboard')
        } else {
          router.push('/')
        }
      }, 800)
    } catch {
      setMessage({ text: 'Erreur réseau', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-6">
        <div className="bg-white rounded-2xl shadow-sm border p-8">
          <h2 className="text-2xl font-bold mb-2">Vérification</h2>
          <p className="text-slate-600 mb-6">
            Code envoyé à <span className="font-medium">{phone}</span>. Saisissez les 6 chiffres.
          </p>

          <form onSubmit={verify} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Code de vérification
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                placeholder="123456"
                className="w-full border rounded-lg px-3 py-2 text-center text-xl font-mono focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full bg-teal-600 text-white font-semibold py-3 rounded-xl disabled:opacity-60 hover:bg-teal-700"
            >
              {loading ? 'Vérification…' : 'Connexion'}
            </button>
          </form>

          {message.text && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm ${
                message.type === 'success' ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {message.text}
            </div>
          )}

          <p className="mt-6 text-xs text-center">
            <button
              onClick={() => {
                sessionStorage.removeItem('ms_phone')
                router.push('/auth/signin')
              }}
              className="text-teal-600 underline underline-offset-4 hover:text-teal-800"
            >
              Changer de numéro
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
