import { chromium, expect } from '@playwright/test'

const base = process.env.BASE_URL || 'http://localhost:5173'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } })
  page.setDefaultTimeout(7000)
  const field = name => page.getByLabel(name, { exact: true })
  const button = name => page.getByRole('button', { name, exact: true })
  const link = name => page.getByRole('link', { name, exact: true })
  const account = page.locator('.bk-account')
  const site = page.locator('.bk-site-link')
  const session = () => page.evaluate(() => JSON.parse(localStorage.getItem('auth.session')))
  const email = 'alexandra.winterbourne.creator@example.com'
  const firstName = 'Alexandra'
  const lastName = 'Winterbourne-Richardson'
  const name = firstName + ' ' + lastName
  const username = 'alex.winter'

  async function start(address) {
    await link('Sign In').click()
    await page.locator('#contact').fill(address)
    await button('Continue with Email').click()
    await field('Password').waitFor()
  }

  await page.goto(base)
  await start(email)
  await field('Password').fill('Creator1!')
  await button('Create Account').click()
  await field('First Name').fill(firstName)
  await field('Last Name').fill(lastName)
  await field('Username').fill(username)
  await page.locator('input[type=file]').setInputFiles('src/assets/preview/avatar.jpg')
  await button('Save Photo').click()
  await page.getByText('Replace Photo').waitFor()
  const photo = await page.locator('.profile-step img.avatar').getAttribute('src')
  expect(photo.startsWith('data:image/png;base64,')).toBe(true)
  await button('Continue').click()
  await expect(page).toHaveURL(base + '/website')
  expect(await session()).toMatchObject({ email, firstName, lastName, username, photo })
  await expect(page.locator('.browser-bar')).toContainText('creators.app/' + username)
  await expect(page.locator('.creator-card h3')).toContainText(name)
  await expect(page.locator('.creator-avatar')).toHaveAttribute('src', photo)
  await button('Complete Building the Website').click()
  await expect(page).toHaveURL(base + '/bookings')
  await expect(account).toContainText(name)
  await page.reload()
  await expect(account.locator('img')).toHaveAttribute('src', photo)
  await expect(account.locator('img')).toHaveCSS('width', '32px')
  await expect(account.locator('img')).toHaveCSS('height', '32px')
  await expect(account.locator('svg')).toHaveCount(2)
  await expect(account).toHaveCSS('height', '63px')
  for (const value of [name, email]) {
    const line = account.getByTitle(value, { exact: true })
    await expect(line).toHaveText(value)
    await expect(line).toHaveCSS('text-overflow', 'ellipsis')
    await expect(line).toHaveCSS('white-space', 'nowrap')
    expect(await line.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true)
  }
  await expect(site).toContainText('creators.app/' + username)
  await expect(site.locator('img')).toHaveAttribute('src', photo)
  await link('Home').click()
  await expect(page.locator('.bk-header h1')).toContainText(firstName)
  await link('Creators.app').click()
  await button('Log Out').click()
  await start('raj@example.com')
  await field('Password').fill('Raj@1234')
  await button('Log In').click()
  await expect(page).toHaveURL(base + '/bookings')
  await expect(account).toContainText('Raj Shah')
  await expect(account.locator('small')).toHaveText('raj@example.com')
  await expect(account.locator('b')).toHaveText('RS')
  await expect(account.locator('img')).toHaveCount(0)
  await expect(site).toContainText('creators.app/raj')
  expect(await session()).toMatchObject({ email: 'raj@example.com', username: 'raj', photo: '' })

  await page.evaluate(() => localStorage.setItem('auth.session', JSON.stringify({
    email: 'example@example.com', username: 'example', firstName: '', lastName: '', photo: '',
  })))
  await page.reload()
  await expect(account.locator('b')).toHaveText('E')
} finally {
  await browser.close()
}

