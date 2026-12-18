import { signedIn } from './helpers/session.mjs'
import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const base = process.env.BASE_URL || 'http://localhost:5173'
const reminder = 'Starts in 10 min'
const live = 'Kabir is waiting — your call has started'

async function fresh(time = '11:51') {
  const page = await browser.newPage({ storageState: signedIn, viewport: { width: 1440, height: 1024 } })
  page.setDefaultTimeout(6000)
  await page.clock.setFixedTime(new Date('2026-12-31T' + time + ':00+05:30'))
  return page
}

async function visit(page, path, text) {
  path += '&call=16:00'
  await page.goto(base + path)
  await expect(page).toHaveURL(base + path)
  const banner = page.getByRole('alert')
  await expect(banner).toContainText(text)
  await expect(banner).toHaveCount(1)
  await expect(banner).toBeInViewport()
  if (path.startsWith('/dashboard')) {
    await expect(page.getByRole('status', { name: 'Loading dashboard' })).toBeVisible()
    await expect(page.getByText('Coming soon')).toBeVisible()
    await expect(banner).toBeVisible()
  } else {
    await expect(page.locator('.bk-hero')).toBeVisible()
  }
}

async function roundTrip(page, simulated) {
  for (const [name, route] of [['Bookings', '/bookings'], ['Home', '/dashboard']]) {
    await page.getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(base + route)
    if (simulated) await expect(page.getByRole('alert')).toContainText(reminder)
    else await expect(page.getByRole('alert')).toHaveCount(0)
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText(simulated ? 'Good afternoon' : 'Good morning')
}

try {
  for (const route of ['/dashboard', '/bookings']) {
    for (const [time, text] of [['15:50', reminder], ['16:00', live]]) {
      const page = await fresh()
      await visit(page, route + '?now=' + time, text)
      if (route === '/dashboard' && time === '15:50') {
        await roundTrip(page, true)
        await page.reload()
        await expect(page.getByRole('alert')).toContainText(reminder)
        await page.getByText('Open lobby').click()
        await expect(page.getByRole('heading', { name: 'Call lobby' })).toBeVisible()
        await expect(page.getByText(reminder)).toBeVisible()
      }
      await page.close()
    }
  }

  const real = await fresh()
  await real.goto(base + '/dashboard')
  await expect(real.getByText('Coming soon')).toBeVisible()
  await expect(real.getByRole('alert')).toHaveCount(0)
  await roundTrip(real, false)
  await real.close()

  // Dismiss a real notification to populate the exact legacy localStorage key.
  const stale = await fresh('15:50')
  await stale.goto(base + '/dashboard?call=16:00')
  await stale.getByRole('button', { name: 'Close notification' }).click()
  expect(await stale.evaluate(() => Object.keys(localStorage).some(k => k.endsWith('.reminder')))).toBe(true)
  await visit(stale, '/dashboard?now=15:50', reminder)
  await stale.getByText('Remind me in 5 min').click()
  await stale.goto(base + '/bookings')
  await expect(stale.locator('.bk-hero')).toBeVisible()
  await expect(stale.getByRole('alert')).toHaveCount(0)
  await visit(stale, '/bookings?now=15:52', 'Starts in 8 min')
  await stale.getByRole('button', { name: 'Close notification' }).click()
  await visit(stale, '/dashboard?now=15:50', reminder)
  await visit(stale, '/dashboard?now=16:00', live)
  await stale.getByText('Dismiss').click()
  await visit(stale, '/bookings?now=16:02', live)

  // A later session can share persisted site data, but must not inherit the test clock.
  const state = await stale.context().storageState()
  await stale.close()
  const next = await browser.newPage({ storageState: state })
  await next.clock.setFixedTime(new Date('2026-12-31T11:51:00+05:30'))
  await next.goto(base + '/dashboard')
  await expect(next.getByText('Coming soon')).toBeVisible()
  await roundTrip(next, false)
} finally {
  await browser.close()
}

