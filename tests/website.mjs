import { signedIn } from './helpers/session.mjs'
import { chromium, expect } from '@playwright/test'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const base = process.env.BASE_URL || 'http://localhost:5173'
try {
  const page = await browser.newPage({ storageState: signedIn, viewport: { width: 1440, height: 1160 } })
  page.setDefaultTimeout(5000)
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto(base + '/website')
  await button('Geist').waitFor()
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images, img => img.decode()))
    await document.fonts.ready
  })
  await page.screenshot({ path: 'test-results/website-1440.png' })
  const full = await page.screenshot({ path: 'test-results/website-full.png', fullPage: true })
  if (existsSync('design/login/3g Your Website.png')) {
    const reference = readFileSync('design/login/3g Your Website.png')
    const comparison = await page.evaluate(async sources => {
      const [a, b] = await Promise.all(sources.map(async src => {
        const img = new Image()
        img.src = 'data:image/png;base64,' + src
        await img.decode()
        return img
      }))
      const canvas = document.createElement('canvas')
      canvas.width = a.width
      canvas.height = a.height
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      function pixels(img) {
        ctx.drawImage(img, 0, 0)
        return ctx.getImageData(0, 0, canvas.width, canvas.height)
      }
      const ref = pixels(a)
      const shot = pixels(b)
      let diff = 0
      for (let i = 0; i < ref.data.length; i++) {
        if (i % 4 === 3) continue
        const delta = Math.abs(ref.data[i] - shot.data[i])
        diff += delta
        ref.data[i] = 255 - delta * 3
      }
      ctx.putImageData(ref, 0, 0)
      return { error: diff / (3 * a.width * a.height), width: b.width, height: b.height,
        png: canvas.toDataURL().split(',')[1] }
    }, [reference, full].map(buffer => buffer.toString('base64')))
    writeFileSync('test-results/website-diff.png', Buffer.from(comparison.png, 'base64'))
    expect([comparison.width, comparison.height]).toEqual([1440, 1168])
  }
  const preview = page.locator('.preview-scroll')
  await expect(preview.locator('.accent').first()).toHaveCSS('background-color', 'rgb(89, 46, 255)')
  for (const [color, value] of Object.entries({ Charcoal: '0, 1, 0', Orange: '255, 77, 0', Red: '233, 40, 31', Purple: '89, 46, 255' })) {
    await button(color).click()
    await expect(button(color)).toHaveAttribute('aria-pressed', 'true')
    await expect(preview.locator('.accent').first()).toHaveCSS('background-color', 'rgb(' + value + ')')
  }
  for (const font of ['Geist', 'Figtree', 'DM Sans', 'Urbanist']) {
    await button(font).click()
    await expect(preview.locator('h3').first()).toHaveCSS('font-family', new RegExp(font))
  }
  await preview.evaluate(node => node.scrollTop = 100)
  await expect.poll(() => preview.evaluate(node => node.scrollTop)).toBeGreaterThan(0)
  await button('Red').click()
  await button('Skip to Dashboard').click()
  await expect(page).toHaveURL(/\/bookings$/)
  await expect(page.getByRole('heading', { name: 'Bookings', exact: true })).toBeVisible()
  await page.reload()
  await page.locator('.bk-site-link').click()
  for (const name of ['Red', 'Urbanist']) await expect(button(name)).toHaveAttribute('aria-pressed', 'true')
  await button('Purple').click()
  await button('Geist').click()
  for (const width of [768, 375]) {
    await page.setViewportSize({ width, height: 960 })
    await page.screenshot({ path: 'test-results/website-' + width + '.png', fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await preview.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    const box = await page.locator('.browser').boundingBox()
    const panel = await page.locator('.settings').boundingBox()
    expect(panel.y).toBeGreaterThan(box.y + box.height)
  }
  await button('Complete Building the Website').click()
  await expect(page).toHaveURL(/\/bookings$/)
  await expect(page.getByRole('heading', { name: 'Bookings', exact: true })).toBeVisible()
} finally {
  await browser.close()
}
