import { signedIn } from './helpers/session.mjs'
import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ storageState: signedIn, viewport: { width: 1440, height: 1024 }, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(5000)
  const base = process.env.BASE_URL || 'http://localhost:5173'
  const loading = page.getByRole('status', { name: 'Loading dashboard' })
  const home = page.getByRole('link', { name: 'Home', exact: true })
  const bookings = page.getByRole('link', { name: 'Go to Bookings' })
  const animation = () => loading.locator('i').first().evaluate(el => getComputedStyle(el, '::after').animationName)

  await page.clock.setFixedTime(new Date('2026-10-05T15:00:00+05:30'))
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('.bk-skeleton')) window.started ??= performance.now()
      else if (window.started && document.querySelector('.bk-coming-soon')) window.elapsed ??= performance.now() - window.started
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto(base + '/dashboard')
  await expect(loading.locator('section')).toHaveCount(6)
  await expect(home).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Good afternoon')
  expect(await animation()).toBe('dashboard-shimmer')
  await expect(loading).toHaveCount(0)
  const duration = await page.evaluate(() => window.elapsed)
  expect(duration).toBeGreaterThanOrEqual(1450)
  expect(duration).toBeLessThan(2200)
  await expect(page.getByText('This section is on the way.')).toBeVisible()
  await bookings.click()
  await expect(page).toHaveURL(base + '/bookings')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await home.click()
  await expect(loading).toBeVisible()
  expect(await animation()).toBe('none')
  await expect(bookings).toBeVisible()
  await home.click()
  await expect(loading).toBeVisible()
  await page.getByRole('link', { name: 'Messages' }).click()
  await expect(loading).toHaveCount(0)
  await expect(bookings).toBeVisible()
} finally { await browser.close() }

