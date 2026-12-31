export default function Confidentialite() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Politique de confidentialité</h1>

      <div className="prose prose-slate max-w-none">
        <h2>1. Données collectées</h2>
        <p>
          Nous collectons votre numéro de téléphone pour l'authentification OTP, ainsi que votre position géographique si vous l'autorisez (tri par proximité des pharmacies).
        </p>

        <h2>2. Utilisation des données</h2>
        <p>
          Vos données ne sont ni vendues ni louées à des tiers. Elles servent uniquement au fonctionnement du service (authentification, géolocalisation, historique de recherche).
        </p>

        <h2>3. Conservation</h2>
        <p>
          Les codes OTP sont conservés 5 minutes maximum. Vos données de compte sont conservées tant que votre compte est actif.
        </p>

        <h2>4. Vos droits</h2>
        <p>
          Vous pouvez demander l'accès, la rectification ou la suppression de vos données à : contact@mediscan-ci.example
        </p>
      </div>
    </main>
  )
}
