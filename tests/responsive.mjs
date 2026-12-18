import { appendFileSync } from 'node:fs'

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

