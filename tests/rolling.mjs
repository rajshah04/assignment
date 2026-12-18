import { signedIn } from './helpers/session.mjs'
import { chromium, expect } from '@playwright/test'

const base = process.env.BASE_URL || 'http://localhost:5173'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ storageState: signedIn, timezoneId: 'America/Los_Angeles' })
  page.setDefaultTimeout(6000)
  await page.clock.setFixedTime(new Date('2027-01-01T11:51:00+05:30'))
  const go = async time => {
    await page.goto(base + '/bookings?now=' + time)
    await page.locator('.bk-list').waitFor()
  }
  const rows = page.locator('.bk-request')
  const upcoming = page.locator('.bk-upcoming article')
  const slots = locator => locator.evaluateAll(nodes => nodes.map(n => Date.parse(n.dataset.slot)))
  const state = () => page.evaluate(() => JSON.parse(localStorage['bookings.aanya']))
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto(base + '/bookings/availability')
  await page.getByRole('checkbox', { name: 'Saturday' }).uncheck()
  await button('Save availability').click()
  await page.getByText('Availability saved', { exact: false }).waitFor()
  const hour = 3600000
  const day = 24 * hour
  for (const date of ['2027-01-01','2028-02-29','2028-12-31']) {
    const now = Date.parse(date + 'T11:51+05:30')
    await go(date === '2027-01-01' ? '11:51' : date + 'T11:51')
    await expect(rows).toHaveCount(6)
    await expect(upcoming).toHaveCount(6)
    const calls = await slots(upcoming)
    expect(calls).toEqual([...calls].sort((a,b) => a-b))
    expect(calls[0]).toBe(Date.parse(date + 'T14:15+05:30'))
    expect(calls.at(-1)).toBe(Date.parse(date + 'T16:00+05:30') + 10 * day)
    await expect(upcoming.first()).toContainText('Today')
    await expect(upcoming.first()).toContainText('Starts in 2h 24m')
    const requests = await slots(rows)
    expect(new Set(requests).size).toBe(5)
    const schedule = (await state()).savedSchedule
    for (const [i,slot] of requests.entries()) {
      expect(slot).toBeGreaterThan(now)
      expect(slot).toBeLessThan(now + 11 * day)
      const local = new Date(slot + 5.5 * hour)
      const rule = schedule.weeklyHours[(local.getUTCDay()+6)%7]
      expect(rule.enabled).toBe(true)
      const row = rows.nth(i)
      const minutes = Number((await row.locator('h3').innerText()).match(/(\d+) min/)[1])
      const end = new Date(+local + minutes * 60000)
      expect(rule.hours.some(h => h.start <= local.toISOString().slice(11,16) && h.end >= end.toISOString().slice(11,16))).toBe(true)
      const requested = Number(await row.getAttribute('data-requested'))
      const remaining = Math.min(requested + 48 * hour, slot - 2 * hour) - now
      const badge = row.locator('.bk-cost .bk-badge')
      await expect(badge).toHaveText('Respond in ' + Math.ceil(remaining / hour) + 'h')
      await expect(badge).toHaveCSS('background-color', 'rgb(255, 244, 229)')
      await expect(badge).toHaveCSS('color', 'rgb(176, 104, 16)')
    }
  }
  await go('2028-12-31T21:16')
  await expect(upcoming.first()).toContainText('Kabir')
  expect((await slots(upcoming))[0]).toBe(Date.parse('2029-01-01T10:00+05:30'))
  await rows.first().getByText('View details').click()
  const panel = page.getByRole('dialog')
  const deadline = panel.getByText('Respond in 22h', { exact: true })
  await expect(deadline).toHaveCSS('background-color', 'rgb(255, 244, 229)')
  await expect(deadline).toHaveCSS('color', 'rgb(176, 104, 16)')
  await expect(panel).toContainText('1 other request')
  await expect(panel).toContainText('Fan since Oct 2028')
  await panel.getByText('Accept', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Request accepted')
  await page.reload()
  await expect(rows).toHaveCount(4)
  await expect(upcoming).toHaveCount(7)
  await expect(page.locator('.bk-upcoming')).toContainText('Priya Sharma')
  const accepted = await slots(upcoming)
  expect(accepted).toEqual([...accepted].sort((a,b) => a-b))
  const saved = await state()
  expect(saved.actions.tara).toMatchObject({ state: 'declined', payment: 'refunded' })
  expect(JSON.stringify(saved)).not.toMatch(/\d{4}-\d\d-\d\d/)
  await rows.first().getByText('Decline').click()
  await button('Decline request').click()
  await button('Undo').waitFor()
  await page.reload()
  await expect(rows).toHaveCount(3)
  await expect(page.locator('.bk-list')).not.toContainText('Rohan')
  await page.getByRole('link', { name: 'Past calls', exact: true }).click()
  await expect(page.getByText('Completed', { exact: true })).toHaveCount(4)
  const today = Date.parse('2028-12-31T00:00+05:30')
  for (const slot of await slots(upcoming)) expect(slot < today && slot >= today - 10 * day).toBe(true)
} finally {
  await browser.close()
}
