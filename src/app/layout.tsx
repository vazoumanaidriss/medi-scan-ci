import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MediScan CI | Prix et disponibilité des médicaments en temps réel',
  description: 'Trouvez un médicament dans les pharmacies d’Abidjan et de Côte d’Ivoire. Prix, stock et statut de garde à l’instant T.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <header className="bg-white border-b sticky top-0 z-20 overflow-x-hidden">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
            <a href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">M</div>
              <span className="font-bold text-lg">MediScan<span className="text-teal-600">CI</span></span>
            </a>
            <nav className="flex gap-2 sm:gap-4 text-sm shrink-0">
              <a href="/pharmacies" className="text-slate-600 hover:text-teal-700 whitespace-nowrap">Pharmacies</a>
              <a href="/auth/signin" className="text-slate-600 hover:text-teal-700 whitespace-nowrap">Connexion</a>
              <a href="/pharmacien/dashboard" className="text-teal-700 font-medium hover:underline whitespace-nowrap">
                <span className="hidden sm:inline">Espace pharmacien</span>
                <span className="sm:hidden">Espace pro</span>
              </a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="bg-white border-t mt-12 py-6 text-sm text-slate-600">
          <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between gap-4">
            <div>
              <p className="font-medium">MediScan CI</p>
              <p className="text-xs text-slate-500 mt-1">Plateforme d'information et d'orientation. Aucune vente ni livraison directe de médicaments.</p>
            </div>
            <nav className="flex gap-4 flex-wrap text-xs">
              <a href="/cgu" className="hover:text-teal-700">CGU</a>
              <a href="/confidentialite" className="hover:text-teal-700">Confidentialité</a>
              <a href="/contact" className="hover:text-teal-700">Contact</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  )
}
