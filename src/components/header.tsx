'use client'

import { useState } from 'react'

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-white border-b sticky top-0 z-20 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <a href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">M</div>
          <span className="font-bold text-lg">MediScan<span className="text-teal-600">CI</span></span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-4 text-sm">
          <a href="/pharmacies" className="text-slate-600 hover:text-teal-700">Pharmacies</a>
          <a href="/auth/signin" className="text-slate-600 hover:text-teal-700">Connexion</a>
          <a href="/pharmacien/dashboard" className="text-teal-700 font-medium hover:underline">Espace pharmacien</a>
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
            <a href="/pharmacies" className="py-2 text-slate-600 hover:text-teal-700" onClick={() => setOpen(false)}>Pharmacies</a>
            <a href="/auth/signin" className="py-2 text-slate-600 hover:text-teal-700" onClick={() => setOpen(false)}>Connexion</a>
            <a href="/pharmacien/dashboard" className="py-2 text-teal-700 font-medium hover:underline" onClick={() => setOpen(false)}>Espace pharmacien</a>
          </div>
        </nav>
      )}
    </header>
  )
}
