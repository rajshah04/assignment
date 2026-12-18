import { signedIn } from './helpers/session.mjs'
import { chromium, expect } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const base = process.env.BASE_URL || 'http://localhost:5173'
  const page = await browser.newPage({ storageState: signedIn, viewport: { width: 1440, height: 650 }, timezoneId: 'America/New_York' })
  page.setDefaultTimeout(6000)
  const button = name => page.getByRole('button', { name, exact: true })
  const sidebar = page.locator('.bk-sidebar')
  const menu = page.getByRole('menu')
  const dialog = page.getByRole('dialog')
  const rows = page.locator('.bk-upcoming article')
  const routes = [
    ['Home', '/dashboard'], ['Bookings', '/bookings'], ['Messages', '/dashboard/messages'],
    ['Analytics', '/dashboard/analytics'], ['Brands & Work', '/bookings/brands'],
    ['DM Automation', '/dashboard/dm-automation'], ['Scheduling Posts', '/dashboard/scheduling-posts'],
    ['Wallet & Earnings', '/dashboard/wallet'], ['Learn & Earn', '/dashboard/learn'], ['Account', '/dashboard/account'],
  ]
  await page.clock.setFixedTime(new Date('2026-12-31T19:10:00+05:30'))
  await page.goto(base + '/bookings/availability')
  await page.getByRole('checkbox', { name: 'Saturday' }).uncheck()
  await button('Save availability').click()
  await page.getByText(/Availability saved/).waitFor()
  await page.locator('.bk-back').click()
  await expect(page.locator('.bk-date')).toHaveText(['Today31','Sat2','Tue5','Thu7','Fri8','Sun10'])
  await expect(rows.first()).toContainText('Starts in 2h 20m')
  await expect(button('Opens at 9:20 PM')).toBeDisabled()
  for (const [label, path] of routes) {
    if (path === '/dashboard/account') {
      await sidebar.locator('.bk-account').click()
      await sidebar.locator('.bk-user-actions a').click()
      await expect(sidebar.locator('.bk-account')).toHaveAttribute('aria-current', 'page')
      await expect(page).toHaveURL(base + path)
      await expect(page.getByText('Coming soon')).toBeVisible()
      continue
    }
    const item = sidebar.locator(':scope > nav a[href="' + path + '"], :scope > a[href="' + path + '"]')
    await item.click()
    await expect(page).toHaveURL(base + path)
    await expect(item).toHaveAttribute('aria-current', 'page')
    await expect(sidebar.locator('[aria-current=page]:visible')).toHaveCount(1)
    if (path === '/bookings/brands') {
      await expect(page.getByRole('tab', { name: 'Brands', selected: true })).toBeVisible()
      await expect(page.getByText('No brand requests yet')).toBeVisible()
    } else if (path !== '/dashboard' && path !== '/bookings') {
      await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible()
      await expect(page.getByText('Coming soon')).toBeVisible()
    }
  }
  expect(await sidebar.evaluate(node => node.scrollTop)).toBeGreaterThan(0)
  await sidebar.locator('.bk-site-link').click()
  await expect(page).toHaveURL(base + '/website')
  await page.goBack()
  await sidebar.getByRole('link', { name: 'Bookings', exact: true }).click()
  await button('Details').first().click()
  await expect(page.locator('.bk-panel')).toContainText('Ananya Rao')
  await page.keyboard.press('Escape')
  const more = button('More options for Kabir Singh')
  await more.click()
  await expect(menu.getByText('View details')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByText('Cancel call')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(more).toBeFocused()
  await more.click()
  await page.locator('.bk-header h1').click()
  await expect(menu).toHaveCount(0)
  await more.press('Enter')
  await page.keyboard.press('Enter')
  await expect(dialog).toContainText('Kabir Singh')
  await button('Done').click()
  await more.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(dialog).toContainText('Cancel call with Kabir Singh?')
  await button('Keep call').click()
  await expect(rows).toHaveCount(6)
  await more.click()
  await menu.getByText('Cancel call').click()
  await button('Confirm cancellation').click()
  await expect(page.getByRole('status')).toContainText('Call with Kabir Singh cancelled')
  await page.reload()
  await expect(rows).toHaveCount(5)
  await expect(rows.first()).toContainText('Ananya Rao')
  await expect(rows.nth(1)).toContainText('Meera Iyer')
  await expect(rows.first()).toContainText('Starts in 1d 22h 50m')
  await expect(page.locator('.bk-request')).toHaveCount(6)
  for (const path of ['availability','pricing','history','upcoming','requests/priya','requests/priya/decline','lobby/ananya']) {
    await page.goto(base + '/bookings/' + path)
    await expect(sidebar.locator(':scope > nav [aria-current=page]')).toHaveText('Bookings')
  }
} finally { await browser.close() }

