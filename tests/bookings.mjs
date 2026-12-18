import { checkWidths } from './responsive.mjs'
import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } })
  page.setDefaultTimeout(5000)
  const button = name => page.getByRole('button', { name, exact: true })
  const stored = () => page.evaluate(() => {
    const key = Object.keys(localStorage).find(k => k.startsWith('bookings.'))
    return JSON.parse(localStorage[key])
  })
  const capture = async id => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'test-results/C' + id + '.png', fullPage: id === 32 })
    await checkWidths(page, 'C' + id)
  }
  await page.goto((process.env.BASE_URL || 'http://localhost:5173') + '/bookings')
  const setup = page.locator('.bk-main a[href="/bookings/availability"]')
  await expect(setup).toHaveCount(2)
  await capture(0)
  await setup.last().click()
  await expect(page).toHaveURL(/bookings\/availability$/)
  await page.getByRole('checkbox', { name: 'Saturday' }).uncheck()
  await button('Save availability').click()
  await page.getByText('Availability saved', { exact: false }).waitFor()
  await page.locator('.bk-back').click()
  const rows = page.locator('.bk-request')
  await expect(rows).toHaveCount(2)
  await capture(1)
  await rows.first().getByText('View details').click()
  await expect(page).toHaveURL(/requests\/priya$/)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Priya Sharma')
  await capture(23)
  await button('Decline').click()
  await expect(dialog).toContainText('Decline Priya')
  await capture(36)
  await dialog.getByRole('checkbox').uncheck()
  await dialog.getByRole('textbox').fill('Sorry, I am travelling.')
  await button('Decline request').click()
  await expect(page.getByRole('status')).toContainText('Request declined · Priya is refunded ₹1,500')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Rohan')
  expect((await stored()).refunds[0]).toMatchObject({
    request: { id: 'priya', payment: 'refunded', amount: 1500 },
    details: { shareLink: false, message: 'Sorry, I am travelling.' },
  })
  await capture(32)
  await button('Undo').click()
  await expect(rows).toHaveCount(2)
  expect((await stored()).pending[0].payment).toBe('held')
  expect((await stored()).refunds).toHaveLength(0)
  await page.reload()
  await expect(rows.first()).toContainText('Priya')
  await rows.first().getByText('Decline').click()
  await button('Decline request').click()
  await button('Undo').waitFor()
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find(k => k.startsWith('bookings.'))
    const data = JSON.parse(localStorage[key])
    data.upcoming.push({ ...data.refunds[0].request, id: 'other' })
    localStorage[key] = JSON.stringify(data)
  })
  await button('Undo').click()
  await expect(page.getByRole('status')).toContainText('slot is no longer free')
  await expect(rows).toHaveCount(1)
} finally {
  await browser.close()
}

