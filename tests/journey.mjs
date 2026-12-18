import { chromium, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const base = process.env.BASE_URL || 'http://localhost:5173'
const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'))
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.location().url + ' ' + message.text()) })
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  page.setDefaultTimeout(8000)
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const field = name => page.getByLabel(name, { exact: true })
  await page.goto(base)
  await link('Get Started').click()
  await link('Use Mobile Number').click()
  await field('Mobile number').fill('9876543210')
  await button('Send Code').click()
  await page.locator('.otp-row input').first().fill('123456')
  await button('Verify').click()
  await field('First Name').fill('Riya')
  await field('Last Name').fill('Singh')
  await field('Username').fill('riya')
  await page.locator('input[type=file]').setInputFiles('src/assets/preview/avatar.jpg')
  await button('Save Photo').click()
  await page.getByText('Replace Photo').waitFor()
  await button('Continue').click()
  await page.getByText('creators.app/riya', { exact: true }).waitFor()
  await button('Complete Building the Website').click()
  await page.setViewportSize({ width: 1440, height: 960 })
  const card = page.locator('.bk-account')
  await expect(card).toContainText('Riya Singh')
  await expect(card.locator('small')).toHaveText('+91 98765 43210')
  await expect(card.locator('img')).toBeVisible()
  const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('auth.session')))
  expect(profile.phone).toBe('+91 98765 43210')
  expect(profile.email).toBeUndefined()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByText('Set up bookings', { exact: true }).click()
  await button('Copy Monday').click()
  const dialog = page.getByRole('dialog')
  for (const name of ['Tuesday', 'Wednesday', 'Thursday', 'Friday']) {
    await dialog.getByRole('checkbox', { name }).check()
  }
  await button('Copy to 4 days').click()
  await page.locator('.bk-back').click()
  await button('Save and leave').click()
  await page.locator('.bk-request').first().getByText('View details').click()
  await page.reload()
  await button('Decline').click()
  await button('Decline request').click()
  await button('Undo').click()
  await expect(page.locator('.bk-request')).toHaveCount(6)
  await button('Details').first().click()
  await button('Done').click()
  await page.locator('summary').click()
  await link('Home').click()
  await expect(page).toHaveURL(/dashboard$/)
  await page.setViewportSize({ width: 768, height: 1024 })
  const routes = {
    '/login/email': '#contact', '/login/phone': '#contact', '/login/otp': '.otp-row',
    '/login/password': '.account-step', '/register/password': '.account-step',
    '/reset-password': '.account-step', '/reset-password/inbox': '.account-step',
    '/profile': '.profile-step', '/website': '.browser', '/dashboard': '.bk-overview',
    '/bookings': '.bk-list', '/bookings/availability': '.av-week',
    '/bookings/pricing': '.bk-tabs', '/bookings/history': '.bk-header', '/bookings/brands': '.bk-header',
    '/bookings/requests/priya': '.bk-panel', '/bookings/requests/priya/decline': '.bk-modal',
    '/bookings/upcoming': '.bk-cancel', '/bookings/lobby/kabir?now=15:52': '.bk-hours',
  }
  const index = await page.request.get(base + '/index.html')
  for (const [path, selector] of Object.entries(routes)) {
    const rule = rewrites.find(({ source }) => new RegExp('^' + source + '$').test(path.split('?')[0]))
    expect(rule?.destination).toBe('/index.html')
    const response = await page.goto(base + path)
    expect(response.status()).toBe(200)
    expect(await response.text()).toBe(await index.text())
    await page.reload()
    await page.locator(selector).waitFor()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  expect(errors).toEqual([])
} finally { await browser.close() }

