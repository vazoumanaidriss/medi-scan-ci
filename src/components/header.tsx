'use client'

import { useState } from 'react'

type User = { id: string; email?: string | null; role: string }

export default function Header({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false)
  const loggedIn = !!user

  const closeAnd = () => setOpen(false)

  async function logout() {
    try {
      await fetch('/api/auth/signout', { method: 'POST' })
    } catch {}
    window.location.href = '/'
  }

  const links = (
    <>
      <a href="/pharmacies" className="text-slate-600 hover:text-teal-700">Pharmacies</a>
      {loggedIn ? (
        <>
          <a href="/dashboard" className="text-teal-700 font-medium hover:underline">Mon tableau de bord</a>
          <button
            type="button"
            onClick={logout}
            className="text-rose-600 hover:text-rose-700 font-medium"
          >
            Déconnexion
          </button>
        </>
      ) : null}
    </>
  )

  return (
    <header className="bg-white border-b sticky top-0 z-20 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <a href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">P</div>
          <span className="font-bold text-lg">PharmaDispo<span className="text-teal-600">CI</span></span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex md:items-center md:gap-4 text-sm">
          <a href="/pharmacies" className="text-slate-600 hover:text-teal-700">Pharmacies</a>
          {loggedIn ? (
            <>
              <a href="/dashboard" className="text-teal-700 font-medium hover:underline">Mon tableau de bord</a>
              <button
                type="button"
                onClick={logout}
                className="text-rose-600 hover:text-rose-700 font-medium"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <a
              href="/login"
              className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700"
            >
              Espace pharmacien
            </a>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden text-2xl leading-none text-slate-700 px-2"
          aria-label="Menu"
          aria-expanded={open}
        >
          ☰
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <nav className="md:hidden border-t bg-white">
          <div className="max-w-6xl mx-auto px-4 py-2 flex flex-col gap-1 text-sm">
            <a href="/pharmacies" className="py-2 text-slate-600 hover:text-teal-700" onClick={closeAnd}>Pharmacies</a>
            {loggedIn ? (
              <>
                <a href="/dashboard" className="py-2 text-teal-700 font-medium hover:underline" onClick={closeAnd}>Mon tableau de bord</a>
                <button type="button" onClick={logout} className="py-2 text-left text-rose-600 hover:text-rose-700 font-medium">Déconnexion</button>
              </>
            ) : (
              <a href="/login" className="py-2 text-teal-700 font-medium hover:underline" onClick={closeAnd}>Espace pharmacien</a>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
