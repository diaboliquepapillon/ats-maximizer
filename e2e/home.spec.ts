import { test, expect } from '@playwright/test'

test.describe('Marketing and dashboard', () => {
  test('home page loads with ATS Elite branding', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /ATS Elite/i })).toBeVisible()
  })

  test('dashboard has main form controls', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByLabel(/Job Description/i)).toBeVisible()
    await expect(page.getByLabel(/Your Resume/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /Load sample/i })).toBeVisible()
  })

  test('privacy page is reachable', async ({ page }) => {
    await page.goto('/privacy')
    await expect(page.getByRole('heading', { name: /^Privacy$/ })).toBeVisible()
  })
})
