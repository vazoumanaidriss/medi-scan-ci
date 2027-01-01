import { test, expect } from '@playwright/test'

test('home page loads and search works', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/PharmaDispo CI/)

  await page.getByPlaceholder(/Ex : paracétamol/).fill('paracétamol')
  await page.getByRole('button', { name: /Rechercher/ }).click()
  await expect(page.getByText(/Résultats pour/)).toBeVisible()
})

test('pharmacies page loads', async ({ page }) => {
  await page.goto('/pharmacies')
  await expect(page.getByText(/Pharmacie du Soleil/)).toBeVisible()
})

test('auth flow (request OTP)', async ({ page }) => {
  await page.goto('/auth/signin')
  await page.getByPlaceholder(/Ex : \+225/).fill('+225 07 00 00 00 00')
  await page.getByRole('button', { name: /Recevoir le code/ }).click()
  await expect(page.getByText(/Code envoyé/)).toBeVisible()
})
