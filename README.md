# PharmaDispo CI — Plateforme de vérification de prix et de disponibilité des médicaments

MVP : **Next.js 14** (App Router) + **Prisma** + **PostgreSQL** + **Tailwind CSS**.

## Prérequis

- Node.js ≥ 18 (installé via [nodejs.org](https://nodejs.org/))
- npm ou pnpm
- PostgreSQL (local ou cloud : Neon, Supabase, Railway…)

## Installation et lancement (local)

### Option A — SQLite (démo rapide, zéro config)

```bash
cd pharmadispo-ci
npm install
# Créez un fichier .env.local
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env.local
echo 'DATABASE_URL="file:./dev.db"' >> .env.local
# Modifiez prisma/schema.prisma : provider = "sqlite"
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Ouvrez http://localhost:3000

### Option B — PostgreSQL (recommandé pour production)

```bash
cd pharmadispo-ci
npm install
# Créez un fichier .env.local avec votre URL PostgreSQL
cat > .env.local <<EOF
JWT_SECRET=$(openssl rand -hex 32)
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
EOF
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Ouvrez http://localhost:3000

## Codes de connexion (OTP, démo)

Après saisie d’un numéro, le code OTP s’affiche dans la **console serveur** (terminal où `npm run dev` tourne) et dans la page de connexion.

Utilisateurs de démo créés par le seed :
- Pharmacien : `+225 07 00 00 00 00` → `/pharmacien/dashboard`
- Patient : `+225 07 11 11 11 11` → page d’accueil
- Admin : `+225 07 99 99 99 99` → `/admin`

## Fonctionnalités implémentées

- Recherche médicaments (nom / INN) et filtre par commune
- Listings stock avec statut (en stock / rupture / réservation) et prix (FCFA)
- Fiche pharmacie et liste des pharmacies (filtre commune / garde)
- **Géolocalisation** : distance des pharmacies affichée et tri par distance si position détectée
- Authentification OTP par téléphone (JWT cookie httpOnly)
- Middleware protège `/pharmacien/*` (rôle pharmacien/admin)
- Espace pharmacien : tableau de bord stock + page de mise à jour stock/prix + demandes reçues
- **Demandes de stock / réservation** (patient → pharmacie) avec notification SMS/WhatsApp simulée en console
- **Notifications SMS/WhatsApp** simulées (console serveur)
- **Admin** : statistiques (page `/admin`)

## Structure

- `src/app` — routes (accueil, `/pharmacies`, `/pharmacien`, `/auth/*`, `/admin`)
- `src/app/api` — API (request-otp, verify-otp, signout, pharmacy/stock, requests)
- `src/middleware.ts` — protection des routes pharmacien
- `src/lib/auth.ts` — JWT (jose) et session
- `src/lib/db.ts` — client Prisma
- `prisma/schema.prisma` — schéma (dont User et VerificationCode)
- `seed.ts` — données de démonstration
- `vercel.json` — configuration de déploiement Vercel

## Tests

```bash
npm install -D @playwright/test
npx playwright install chromium
npx playwright test
```

Un job GitHub Actions (`.github/workflows/ci.yml`) exécute le build et les tests à chaque push/pull request.

## Déploiement : Vercel + PostgreSQL (production)

### Étape 1 — Créer une base PostgreSQL

Choisissez l’un des providers :

| Provider | URL | Gratuit ? |
|----------|-----|-----------|
| **Neon** | https://neon.tech/ | Oui (500 MB) |
| **Supabase** | https://supabase.com/ | Oui (500 MB) |
| **Railway** | https://railway.app/ | Essai gratuit |

Créez un projet et récupérez l’URL de connexion PostgreSQL (format : `postgresql://user:password@host:5432/dbname?sslmode=require`).

### Étape 2 — Pousser le code sur GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/VOTRE_USER/pharmadispo-ci.git
git push -u origin main
```

### Étape 3 — Connecter GitHub à Vercel

1. Allez sur [vercel.com](https://vercel.com/) et connectez-vous avec GitHub.
2. Cliquez sur « **Add New Project** » → importez le dépôt `pharmadispo-ci`.
3. Vercel détecte automatiquement Next.js.

### Étape 4 — Ajouter les variables d’environnement dans Vercel

Dans le projet Vercel → **Settings** → **Environment Variables**, ajoutez :

| Variable | Valeur |
|----------|--------|
| `DATABASE_URL` | URL PostgreSQL (de l’étape 1) |
| `JWT_SECRET` | Résultat de `openssl rand -hex 32` |

### Étape 5 — Modifier le schéma Prisma

Le schéma est déjà configuré pour PostgreSQL (`provider = "postgresql"`). Aucune modification nécessaire si vous déployez avec PostgreSQL.

> Pour revenir à SQLite en local : changez `provider = "sqlite"` et mettez `DATABASE_URL="file:./dev.db"` dans `.env.local`.

### Étape 6 — Déployer

Cliquez sur **Deploy**. Le script `build` (`prisma generate && prisma db push --accept-data-loss && next build`) s’exécute automatiquement.

### Étape 7 — Insérer les données de démonstration (seed)

Après le déploiement, exécutez le seed manuellement via la console Vercel ou un job CI :

```bash
npx prisma db push --skip-generate
npm run db:seed
```

Ou utilisez l’onglet « **Functions** » de Vercel pour exécuter le seed.

### Étape 8 — Accéder à l’application

Votre application est disponible sur `https://pharmadispo-ci.vercel.app` (ou votre domaine personnalisé).

## Notes

- **SQLite** est utilisé pour le développement local rapide. **PostgreSQL** est recommandé pour la production.
- Le SMS OTP et les notifications demandes sont simulés en console. En production : Twilio / Orange / MTN / Communo / WhatsApp Business API.
- Toutes les données sont fictives pour la maquette/pilotage.
- Le fichier `.env.local` est ignoré par Git (`.gitignore`). Ne commitez jamais vos secrets.
