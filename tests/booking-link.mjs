import { chromium, expect } from '@playwright/test'

const base = process.env.BASE_URL || 'http://localhost:5173'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1024 },
  })
  const username = 'alexandra.winterbourne'
  const link = 'creator.link/' + username
  await page.goto(base)
  await page.evaluate(username => localStorage.setItem('auth.session', JSON.stringify({
    firstName: 'Alexandra', lastName: 'Winterbourne', username, photo: '', email: 'alex@example.com',
  })), username)
  await page.goto(base + '/bookings/availability')
  const card = page.locator('.av-link')
  await expect(card).toHaveText('Your booking page' + link + 'CopyOpen')
  await expect(card).toHaveCSS('position', 'fixed')
  const copy = card.getByRole('button')
  const open = card.getByRole('link')
  await expect(open).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(open).toHaveAttribute('target', '_blank')
  const url = card.locator('b')
  await expect(url).toHaveAttribute('title', link)
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 812 })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(url).toHaveCSS('text-overflow', 'ellipsis')
    expect(await url.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)
    const box = await card.boundingBox()
    expect(box.x).toBeGreaterThan(0)
    expect(box.x + box.width).toBeCloseTo(width - (width === 375 ? 6 : 32))
    expect(box.y + box.height).toBe(788)
  }
  await page.evaluate(() => {
    // Isolate the test from the user's system clipboard.
    navigator.clipboard.writeText = async text => { window.copied = text }
  })
  await copy.click()
  await expect(copy).toHaveText('Copied')
  expect(await page.evaluate(() => window.copied)).toBe('https://' + link)
  await page.waitForTimeout(1500)
  expect(await copy.textContent()).toBe('Copied')
  await expect(copy).toHaveText('Copy', { timeout: 1000 })
  await page.evaluate(async () => {
    window.copied = ''
    document.execCommand = command => {
      if (command !== 'copy') return false
      window.copied = window.getSelection().toString()
      return true
    }
    navigator.clipboard.writeText = () => Promise.reject(new Error('Denied'))
  })
  await copy.click()
  await expect(copy).toHaveText('Copied')
  expect(await page.evaluate(() => window.copied)).toBe('https://' + link)
  const popup = page.waitForEvent('popup')
  await open.click()
  const preview = await popup
  await expect(preview).toHaveURL(base + '/website')
  await expect(preview.getByText('creators.app/' + username, { exact: true })).toBeVisible()
  expect(await preview.evaluate(() => window.opener)).toBeNull()
} finally { await browser.close() }
