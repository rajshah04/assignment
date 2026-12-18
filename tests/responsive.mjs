import { appendFileSync } from 'node:fs'
import { expect } from '@playwright/test'

export async function checkWidths(page, name) {
  if (!process.env.RESPONSIVE) return
  const desktop = page.viewportSize()
  for (const width of [375, 768]) {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 1024 })
    await page.screenshot({ path: 'test-results/' + name + '-' + width + '.png', fullPage: true })
    const issues = await page.evaluate(() => [...document.querySelectorAll('html,main,dialog,.auth-card,section,fieldset,.bk-columns,.av-grid,.bk-header,.bk-actions,.bk-row-actions,.av-row,.bk-upcoming,.bk-request,.profile-step,.bk-main,.bk-overlay-content,footer')]
      .filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
      .map(el => (el.className || el.tagName) + ':' + (el.scrollWidth - el.clientWidth)))
    if (issues.length) appendFileSync('test-results/widths.txt', name + '/' + width + ' ' + issues.join(',') + '\n')
  }
  await page.setViewportSize(desktop)
}

export async function checkBookingLink(page, state) {
  const desktop = page.viewportSize()
  for (const viewport of [desktop, { width: 375, height: 812 }, { width: 768, height: 1024 }]) {
    if (viewport !== desktop) await page.setViewportSize(viewport)
    if (state === '40b') {
      await expect(page.locator('.bk-toast')).toBeInViewport()
      await expect(page.locator('.av-link')).toBeHidden()
      continue
    }
    const issues = await page.evaluate(() => {
      const card = document.querySelector('.av-link').getBoundingClientRect()
      const problems = []
      if (card.left < 0 || card.right > innerWidth || card.bottom !== innerHeight - 24 || card.height !== 53)
        problems.push(JSON.stringify(card))
      for (const el of document.querySelectorAll('.av-save,.bk-toast,.bk-modal[open],.av-copy,.av-dropdown')) {
        const box = el.getBoundingClientRect()
        if (box.left < card.right && box.right > card.left && box.top < card.bottom && box.bottom > card.top)
          problems.push(el.className)
      }
      return problems
    })
    if (issues.length) throw new Error('C' + state + ' at ' + viewport.width + 'px: ' + issues.join(', '))
  }
  await page.setViewportSize(desktop)
}

