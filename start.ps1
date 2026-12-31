$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "Installation des dependances..." -ForegroundColor Cyan
npm install

Write-Host "Generation de Prisma..." -ForegroundColor Cyan
npx prisma generate

Write-Host "Creation de la base..." -ForegroundColor Cyan
npx prisma db push

Write-Host "Seed des donnees de demonstration..." -ForegroundColor Cyan
npm run db:seed

Write-Host "Lancement du serveur..." -ForegroundColor Cyan
npm run dev
