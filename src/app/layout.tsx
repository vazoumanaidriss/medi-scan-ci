import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/header'
import { getCurrentUser } from '@/lib/auth'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PharmaDispo CI | Prix et disponibilité des médicaments en temps réel',
  description: 'Trouvez un médicament dans les pharmacies d’Abidjan et de Côte d’Ivoire. Prix, stock et statut de garde à l’instant T.',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getCurrentUser()
  return (
    <html lang="fr">
      <body className={`${inter.className} overflow-x-hidden`}>
        <Header user={user} />
        {children}
        <footer className="bg-white border-t mt-12 py-6 text-sm text-slate-600">
          <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between gap-4">
            <div>
              <p className="font-medium">PharmaDispo CI</p>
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
