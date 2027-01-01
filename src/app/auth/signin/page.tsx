'use client'

import { useState } from 'react'

export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'info' | 'success' | 'error' }>({ text: '', type: 'info' })

  async function login(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: 'info' })

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage({ text: data.error || 'Erreur', type: 'error' })
        return
      }

      setMessage({ text: 'Connexion réussie !', type: 'success' })
      setTimeout(() => {
        if (data.user.role === 'pharmacien' || data.user.role === 'admin') {
          window.location.href = '/pharmacien/dashboard'
        } else {
          window.location.href = '/'
        }
      }, 1000)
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
          <h2 className="text-2xl font-bold mb-2">Connexion PharmaDispo CI</h2>
          <p className="text-slate-600 mb-6">
            Connectez-vous avec votre email et mot de passe.
          </p>

          <form onSubmit={login} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white font-semibold py-3 rounded-xl disabled:opacity-60 hover:bg-teal-700"
            >
              {loading ? 'Connexion…' : 'Se connecter'}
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

          <p className="mt-6 text-xs text-slate-500 text-center">
            Pas encore de compte ?{' '}
            <a href="/auth/signup" className="text-teal-600 hover:underline">
              Créer un compte
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
