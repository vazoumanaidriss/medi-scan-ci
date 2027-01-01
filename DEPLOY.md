# Guide de déploiement PharmaDispo CI — Débutant complet

> Objectif : transformer votre projet local en application en ligne sur **Vercel** avec une base **PostgreSQL** (Neon).
> Prérequis : Node.js installé, accès à un compte GitHub, accès à un compte Vercel et à un compte Neon.

---

## Étape 1 — Créer une base PostgreSQL avec Neon

### 1.1 Créer un compte Neon (gratuit)

1. Ouvrez https://neon.tech dans votre navigateur.
2. Cliquez sur **Sign Up**.
3. Choisissez **Continue with GitHub** (plus rapide) ou un email/mot de passe.
4. Si vous utilisez GitHub, autorisez Neon à accéder à vos comptes.
5. Choisissez **Plan** → **Free** (suffisant pour le test).
6. Attendez quelques secondes : la page affiche votre organisation/projects.

### 1.2 Créer un projet

1. Dans le tableau de bord Neon, cliquez sur **Create Project** (ou **New Project**).
2. Donnez un nom : `pharmadispo-ci`.
3. Choisissez la région la plus proche de vous, par exemple **AWS us-east-1** ou **eu-central-1**.
4. Cliquez sur **Create Project**.
5. Neon crée automatiquement une base de données nommée `neondb` (ou `database`).

### 1.3 Récupérer l’URL de connexion

1. Dans le panneau de droite de la page du projet, cherchez **Connection string** ou **Connection Details**.
2. Sélectionnez le format **Connection string** (ou **Direct connection** si disponible).
3. Vous verrez une URL du type :

   ```
   postgresql://user:password@ep-xxx-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

4. Copiez cette URL (cliquez sur le bouton de copie). Celle-ci est votre `DATABASE_URL`.

> 🔐 Ne partagez pas cette URL publiquement : elle contient un mot de passe.

### 1.4 (Optionnel) Tester la connexion locale

Vous pouvez tester avec `psql` ou un client comme DBeaver/DataGrip, mais ce n’est pas obligatoire pour le déploiement Vercel.

**Fin de l’Étape 1.** Notez bien l’URL — vous la réutiliserez à l’Étape 4.

---

## Étape 2 — Pousser le code sur GitHub

### 2.1 Créer un dépôt GitHub (si vous n’en avez pas)

1. Ouvrez https://github.com et connectez-vous ou créez un compte.
2. Cliquez sur **+** (en haut à droite) → **New repository**.
3. Donnez un nom : `pharmadispo-ci`.
4. Laissez **Public** ou **Private** (les deux marchent avec Vercel).
5. **Ne** cochez pas « Initialize with README » (vous avez déjà des fichiers).
6. Cliquez sur **Create repository**.
7. GitHub affiche une page avec des commandes. Notez l’URL du dépôt, par exemple :

   ```
   https://github.com/VOTRE_NOM/pharmadispo-ci.git
   ```

### 2.2 Pousser le code depuis votre dossier local

Ouvrez **PowerShell** dans `D:\SITE WEB\pharmadispo-ci` et tapez **une commande à la fois**.

#### Vérifier que Git est installé

```powershell
git --version
```

Si une version s’affiche (ex. `git version 2.44.0`), c’est bon.
Si vous obtenez une erreur « n’est pas reconnu », installez Git depuis https://git-scm.com/download/win et redémarrez PowerShell.

#### Initialiser le dépôt local

```powershell
cd "D:\SITE WEB\pharmadispo-ci"
git init
```

#### Configurer votre identité (une seule fois)

```powershell
git config --global user.name "Votre Nom"
git config --global user.email "votre.email@example.com"
```

Remplacez par vos infos.

#### Ajouter les fichiers

```powershell
git add .
```

> Cette commande ajoute tous les fichiers du dossier. Le `.gitignore` exclut `node_modules`, `.next`, `.env.local`, etc. Vérifiez que le `.env.local` n’est pas ajouté (il ne doit pas l’être : il contient vos secrets).

#### Vérifier ce qui sera commité (recommandé)

```powershell
git status
```

Vous devez voir une liste de fichiers. Fichier `node_modules` ou `.env.local` ne doivent **pas** apparaître. S’ils apparaissent, le `.gitignore` n’est pas correct.

#### Créer le premier commit

```powershell
git commit -m "Initial commit PharmaDispo CI"
```

Si Git demande de configurer user.name/user.email, répétez la commande `git config` ci-dessus.

#### Associer le dépôt distant

Remplacez l’URL par celle de votre dépôt GitHub :

```powershell
git remote add origin https://github.com/VOTRE_NOM/pharmadispo-ci.git
```

Si Git demande d’entrer un nom d’utilisateur/mot de passe à chaque push :
- **Option simple** : créez un **Personal Access Token** GitHub (Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token → cochez `repo`). Utilisez ce token comme mot de passe.
- **Option plus confortable** : installez **GitHub Desktop** et cliquez sur « Publish repository ».

#### Pousser sur GitHub

```powershell
git push -u origin main
```

Si la branche s’appelle `master` par défaut, utilisez `git push -u origin master`. GitHub peut demander de créer `main` ; dans ce cas :

```powershell
git branch -M main
git push -u origin main
```

**Fin de l’Étape 2.** Retournez sur https://github.com/VOTRE_NOM/pharmadispo-ci et vérifiez que les fichiers sont visibles (pas de `node_modules`, pas de `.env.local`).

---

## Étape 3 — Connecter GitHub à Vercel

### 3.1 Créer un compte Vercel

1. Ouvrez https://vercel.com.
2. Cliquez sur **Sign Up**.
3. Choisissez **Continue with GitHub** et autorisez Vercel.

### 3.2 Importer le dépôt

1. Dans le tableau de bord Vercel, cliquez sur **Add New…** → **Project**.
2. Sur la page « Import Git Repository », cliquez sur **Import Git Repository** (ou sur votre dépôt si déjà listé).
3. Si votre dépôt n’apparaît pas, cliquez sur **Adjust GitHub App Permissions** et autorisez l’accès au dépôt.
4. Sélectionnez le dépôt `pharmadispo-ci` → cliquez sur **Import**.
5. Vérifiez les paramètres :
   - **Framework Preset** : **Next.js** (auto-détecté)
   - **Root Directory** : laissez vide (si le projet est à la racine) ou `pharmadispo-ci` si le dépôt contient un sous-dossier
   - **Build Command** : doit correspondre à `npm run build` (ou laisser auto)
   - **Output Directory** : `.next` (auto)
6. Cliquez sur **Deploy**.

> ⚠️ Ne cliquez pas encore sur Deploy si vous devez d’abord ajouter les variables d’environnement (étape 4). Vous pouvez ajouter les variables avant ou après, mais sans elles le build échouera à la base.

**Fin de l’Étape 3.** Vous êtes sur la page de déploiement de Vercel.

---

## Étape 4 — Ajouter les variables d’environnement dans Vercel

1. Dans le projet Vercel, cliquez sur **Settings** (en haut).
2. Dans le menu de gauche, cliquez sur **Environment Variables** (ou **Build & Development** → **Environment Variables** selon l’interface).
3. Cliquez sur **Add New** (ou **Add**).
4. Remplissez :

   | Champ | Valeur |
   |-------|--------|
   | **Key** | `DATABASE_URL` |
   | **Value** | votre URL Neon (étape 1.3) |
   | **Environments** | cochez `Production`, `Preview`, `Development` |

5. Cliquez sur **Save**.
6. Ajoutez une deuxième variable :
   - **Key** : `JWT_SECRET`
   - **Value** : une chaîne aléatoire longue
   - **Environments** : `Production`, `Preview`, `Development`
7. Sauvegardez.

### Comment générer un JWT_SECRET

En PowerShell :

```powershell
-join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
```

Copiez le résultat dans la valeur de `JWT_SECRET`. (Ou utilisez `openssl rand -hex 32` si vous avez OpenSSL.)

> 🔐 Le JWT_SECRET sert à signer les sessions de connexion. Ne le commitez pas dans GitHub.

**Fin de l’Étape 4.** Vous pouvez maintenant déployer.

---

## Étape 5 — Déployer sur Vercel

### 5.1 Lancer le déploiement

1. Sur la page du projet Vercel, cliquez sur **Deployments** (ou retournez sur le tableau de bord).
2. Si le déploiement n’a pas commencé automatiquement, cliquez sur **Deploy** → **Deploy**.
3. Vercel lance le build :
   - `npm install`
   - `prisma generate`
   - `prisma db push --accept-data-loss`
   - `next build`

   Le build peut prendre 1 à 3 minutes.

### 5.2 Surveiller le build

Cliquez sur le déploiement en cours. Vous verrez les logs. Regardez surtout :
- Si `prisma db push` affiche « The database is now in sync » ou une erreur de connexion.
- Si `next build` s’achève avec « ✅ Build Completed ».

**Fin de l’Étape 5.** Le déploiement est en cours ou terminé.

---

## Étape 6 — Insérer les données de démo (seed)

Le déploiement crée la base et les tables, mais **pas** les médicaments/pharmacies/utilisateurs de démo. Il faut lancer le seed.

### 6.1 Lancer le seed

Vous avez plusieurs options.

**Option A — Console Vercel (via Functions ou Logs)**

Si votre déploiement expose des fonctions serverless, vous ne pouvez pas directement exécuter un script dans le même contexte. Une méthode simple pour débutant :

- Utilisez un **job GitHub Actions** ou **vercel.json** avec un script de build qui lance le seed après `db push`.
- Ou utilisez l’interface **Neon** (SQL editor) pour insérer des données manuellement — mais c’est fastidieux.

**Option B — Script local avec la même base**

Depuis votre machine, connectez-vous à la même base PostgreSQL (via `DATABASE_URL`) et lancez le seed :

```powershell
cd "D:\SITE WEB\pharmadispo-ci"
$env:DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
npm run db:seed
```

> Attention : si vous utilisez un pooler Neon (`-pooler`), le seed peut fonctionner, mais assurez-vous que `DATABASE_URL` pointe vers la même base que celle utilisée par Vercel.

**Option C — Ajouter le seed dans le build (pour le test)**

Pour un prototype, vous pouvez modifier le script `build` pour inclure le seed après `db push`. À faire avec prudence : le seed doit être idempotent (les `upsert` sont conçus pour cela). Exemple dans `package.json` :

```json
"build": "prisma generate && prisma db push --accept-data-loss && tsx seed.ts && next build"
```

Mais l’idéal en production est de ne pas seeder à chaque build. Pour un test, c’est acceptable.

### 6.2 Vérifier que le seed a fonctionné

Regardez les logs du seed : il doit afficher `Seed terminé : 10 médicaments, 8 pharmacies, stocks aléatoires, 3 utilisateurs.` (avec l’admin ajouté).

**Fin de l’Étape 6.** Les données sont dans la base.

---

## Étape 7 — Accéder à l’application

### 7.1 Ouvrir l’URL de déploiement

Sur Vercel, dans le projet, cliquez sur **Domains** ou sur l’URL du déploiement, par exemple :

```
https://pharmadispo-ci.vercel.app
```

Ou cliquez sur l’URL générée dans le déploiement réussi.

### 7.2 Tester l’application

- Ouvrez l’URL : vous devez voir la page d’accueil PharmaDispo CI.
- Tapez `paracétamol` dans la barre de recherche.
- Pour tester la connexion : `/auth/signin` → entrez `+225 07 00 00 00 00` (pharmacien) → le code OTP s’affiche (simulé, en dev ou via un SMS réel si vous l’avez configuré) → saisissez le code → vous arrivez sur `/pharmacien/dashboard`.
- Testez l’admin : `+225 07 99 99 99 99` → `/admin`.

### 7.3 (Optionnel) Personnaliser le domaine

Dans Vercel : **Settings → Domains** → **Add** → saisissez votre domaine (ex. `pharmadispo-ci.com`) → suivez les instructions DNS.

---

## Dépannage courant

| Problème | Solution |
|----------|----------|
| Build échoue avec `DATABASE_URL` manquant | Ajoutez la variable dans Vercel Settings → Environment Variables (pour Production, Preview, Development) puis redéployez |
| Erreur Prisma P1012 « Environment variable not found » | La variable `DATABASE_URL` n’est pas visible par le build : vérifiez l’environnement sélectionné et redéployez |
| `prisma db push` échoue avec « provider sqlite » | Le schéma est en `sqlite` : passez à `postgresql` dans `prisma/schema.prisma` |
| Seed échoue « name does not exist » | Le schéma a changé mais la base non recréée : relancez `npx prisma db push` avec la bonne `DATABASE_URL` |
| Le site affiche une erreur 500 | Regardez les logs Vercel (Deployments → déploiement → Logs) ; souvent un problème de base ou d’environment variable |
| Le seed ne tourne pas sur Vercel | Utilisez l’option script local avec la même base, ou un job GitHub Actions |

---

## Résumé des URLs utiles

- Neon : https://neon.tech/
- Vercel : https://vercel.com/
- GitHub : https://github.com/
- Neon SQL Editor : dans le dashboard Neon, onglet **Query** (pour exécuter du SQL)

Bon déploiement !
