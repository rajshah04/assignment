import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const base = process.env.BASE_URL || 'http://localhost:5173'
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1024 } })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    window.protectedRendered = false
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        const selector = '.dashboard, .website, .profile-step'
        if (node instanceof Element && (node.matches(selector) || node.querySelector(selector))) window.protectedRendered = true
      }
    }).observe(document, { childList: true, subtree: true })
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const go = path => page.goto(base + path)
  async function login() {
    await page.locator('#contact').fill('raj@example.com')
    await button('Continue with Email').click()
    await page.locator('#password').fill('Raj@1234')
    await button('Log In').click()
  }
  const deep = '/bookings/requests/priya?now=2028-02-29T11:51&from=review%20link#details'
  for (const path of [
    '/dashboard', '/dashboard/account', '/dashboard/messages', '/dashboard/analytics',
    '/dashboard/dm-automation', '/dashboard/scheduling-posts', '/dashboard/wallet', '/dashboard/learn',
    '/bookings','/bookings/availability','/bookings/pricing','/bookings/brands','/bookings/history',
    '/bookings/upcoming','/bookings/requests/priya/decline','/bookings/lobby/kabir?now=15:52',
    '/website','/profile','/%62ookings/availability','/DASHBOARD/messages/',deep,
  ]) {
    await go(path)
    await expect(page).toHaveURL(base + '/login/email')
    await expect(page.locator('#contact')).toBeVisible()
    expect(await page.evaluate(() => window.protectedRendered)).toBe(false)
    expect(await page.evaluate(() => sessionStorage.getItem('auth.returnTo'))).toBe(path)
  }
  await page.reload()
  await login()
  await expect(page).toHaveURL(base + deep)
  await expect(page.locator('.bk-panel')).toContainText('Priya Sharma')
  await page.reload()
  await expect(page.locator('.bk-panel')).toContainText('Priya Sharma')
  await expect(page).toHaveURL(base + deep)
  expect(await page.evaluate(() => sessionStorage.getItem('auth.returnTo'))).toBeNull()
  for (const route of ['/login/email','/login/phone','/login/otp','/login/password','/register/password','/reset-password']) {
    await go(route)
    await expect(page).toHaveURL(base + '/bookings')
  }
  await go('/bookings/availability?now=15:50&call=16:00')
  await button('Close notification').click()
  await page.getByRole('checkbox', { name: 'Saturday' }).uncheck()
  await button('Save availability').click()
  await page.getByText(/Availability saved/).waitFor()
  await page.locator('.bk-back').click()
  await page.locator('.bk-request').first().getByText('Accept', { exact: true }).click()
  await page.getByText('Request accepted').waitFor()
  const saved = await page.evaluate(() => localStorage.getItem('bookings.raj'))
  expect(JSON.parse(saved).actions.priya.state).toBe('accepted')
  const other = await context.newPage()
  await other.goto(base + '/dashboard?now=11:00')
  await other.locator('.bk-overview').waitFor()
  await page.locator('.bk-account').click()
  await button('Log out').click()
  await expect(page).toHaveURL(base + '/')
  await expect(page.getByRole('link', { name: 'Sign In' })).toBeVisible()
  await expect(other).toHaveURL(base + '/login/email')
  expect(await other.evaluate(() => sessionStorage.getItem('bookings.demoClock'))).toBeNull()
  await other.close()
  expect(await page.evaluate(() => localStorage.getItem('bookings.raj'))).toBe(saved)
  expect(await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter(k =>
    k === 'auth.session' || k.startsWith('auth.return') || k.includes('alert.') || k === 'bookings.demoClock'))).toEqual([])
  for (const route of ['/login/password','/register/password','/reset-password','/reset-password/inbox','/login/otp']) {
    await go(route)
    await expect(page).toHaveURL(base + (route === '/login/otp' ? '/login/phone' : '/login/email'))
    await expect(page.locator('#contact')).toBeVisible()
  }
  await go('/dashboard/messages?now=11:30')
  await page.getByRole('button', { name: /Google/ }).click()
  await expect(page).toHaveURL(base + '/profile')
  await go('/website')
  await expect(page).toHaveURL(base + '/profile')
  await page.reload()
  await page.getByLabel('First Name').fill('Anu')
  await page.getByLabel('Last Name').fill('Shah')
  await page.getByLabel('Username').fill('anushah')
  await page.locator('input[type=file]').setInputFiles('src/assets/preview/avatar.jpg')
  await button('Save Photo').click()
  await page.getByText('Replace Photo').waitFor()
  await button('Continue').click()
  await expect(page).toHaveURL(base + '/website')
  await go('/bookings')
  await expect(page).toHaveURL(base + '/website')
  await page.reload()
  await button('Skip to Dashboard').click()
  await expect(page).toHaveURL(base + '/dashboard/messages?now=11:30')
  await expect(page.getByText('Coming soon')).toBeVisible()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('.bk-mobile-nav summary').click()
  await button('Log out').click()
  await expect(page).toHaveURL(base + '/')
  await go('/bookings')
  await expect(page).toHaveURL(base + '/login/email')
  expect(errors).toEqual([])
} finally { await browser.close() }
