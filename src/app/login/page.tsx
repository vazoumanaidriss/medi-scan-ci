'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function LoginPage() {
  const [tab, setTab] = useState<'signin' | 'register'>('signin')

  return (
    <main className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-6 text-center">Espace pharmacien</h1>
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('signin')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium ${
            tab === 'signin' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Se connecter
        </button>
        <button
          onClick={() => setTab('register')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium ${
            tab === 'register' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Inscrire ma pharmacie
        </button>
      </div>

      {tab === 'signin' ? (
        <div className="bg-white rounded-2xl border shadow-sm p-6 text-center">
          <p className="text-slate-600 mb-4">Connectez-vous avec votre email et mot de passe.</p>
          <Link
            href="/auth/signin"
            className="inline-block bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
          >
            Aller à la connexion
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border shadow-sm p-6 text-center">
          <p className="text-slate-600 mb-4">Inscrivez votre pharmacie pour accéder à l'espace pharmacien.</p>
          <Link
            href="/pharmacies/register"
            className="inline-block bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
          >
            Aller à l'inscription
          </Link>
        </div>
      )}
    </main>
  )
}
