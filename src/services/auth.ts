const wait = () => new Promise<void>(resolve => setTimeout(resolve, 750))

export const existingEmail = 'raj@example.com'

export async function checkEmail(email: string) {
  await wait()
  sessionStorage.setItem('auth.email', email)
  return email.toLowerCase() === existingEmail
}

export async function login(email: string, password: string) {
  await wait()
  if (email.toLowerCase() !== existingEmail || password !== 'Raj@1234') return false
  const saved = localStorage.getItem('auth.rajProfile')
  const profile: ProfileData = saved ? JSON.parse(saved) : {
    firstName: 'Raj', lastName: 'Shah', username: 'raj', photo: '',
  }
  finishSession({ ...profile, email: existingEmail })
  return true
}

export async function resetPassword(email: string) {
  await wait()
  sessionStorage.setItem('auth.email', email)
}

export type ProfileData = { firstName: string; lastName: string; username: string; photo: string }
export const taken = ['raj', 'admin', 'creator']

export async function uploadPhoto(name: string) {
  await wait()
  return navigator.onLine && !name.toLowerCase().includes('fail')
}

export type Session = ProfileData & {
  stage: 'profile' | 'website' | 'complete'
  email?: string
  phone?: string
  website?: { theme: string; font: string }
}

export function readSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem('auth.session') || 'null')
    if (!session || typeof session.username !== 'string') return null
    // Existing profiles saved before staged signup were complete accounts.
    session.stage ??= 'complete'
    if (!['profile', 'website', 'complete'].includes(session.stage)) return null
    if (session.stage !== 'profile' && !session.username.trim()) return null
    if (session.username === 'raj' && !session.email && !session.phone) session.email = existingEmail
    return session
  } catch {
    return null
  }
}

export function creator() {
  return readSession()!
}

export function identity(user: Session) {
  const first = user.firstName?.trim() || ''
  const last = user.lastName?.trim() || ''
  const contact = user.email || user.phone || '@' + user.username
  const name = [first, last].filter(Boolean).join(' ') || user.username || contact
  const initials = ((first.slice(0, 1) + last.slice(0, 1)) || contact.slice(0, 1)).toUpperCase()
  return { name, contact, initials }
}

export async function saveProfile(data: ProfileData) {
  await wait()
  const session = readSession()
  if (session?.stage !== 'profile') return
  localStorage.setItem('auth.session', JSON.stringify({
    ...session, ...data, firstName: data.firstName.trim(), lastName: data.lastName.trim(), stage: 'website',
  }))
}

function clearContact() {
  for (const key of ['pending', 'profile', 'email', 'phone']) {
    localStorage.removeItem('auth.' + key)
    sessionStorage.removeItem('auth.' + key)
  }
}

export function finishSession(profile: Omit<Session, 'stage'>) {
  const saved = JSON.stringify({ ...profile, stage: 'complete' })
  localStorage.setItem('auth.session', saved)
  if (profile.email === existingEmail) localStorage.setItem('auth.rajProfile', saved)
  clearContact()
}

export function destination() {
  const path = sessionStorage.getItem('auth.returnTo')
  sessionStorage.removeItem('auth.returnTo')
  return path && /^\/(bookings|dashboard|website)(?:[/?#]|$)/i.test(path) ? path : '/bookings'
}

export function clearTabState() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith('auth.') || key === 'bookings.demoClock' || key.includes('.alert.')) sessionStorage.removeItem(key)
  }
}

export function clearSession() {
  localStorage.removeItem('auth.session')
  clearContact()
  clearTabState()
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('alert.')) localStorage.removeItem(key)
  }
}

export function logout() {
  clearSession()
  window.location.replace('/')
}

export async function sendCode(phone: string) {
  await wait()
  sessionStorage.setItem('auth.phone', phone)
}

export async function continueAsNewUser(method: string, identifier?: string) {
  await wait()
  clearContact()
  const contact = method === 'email' ? { email: identifier } : method === 'phone' ? { phone: identifier } : {}
  localStorage.setItem('auth.session', JSON.stringify({
    ...contact, method, stage: 'profile', firstName: '', lastName: '', username: '', photo: '',
  }))
}

export async function verifyCode(code: string, phone: string) {
  if (!/^\d{6}$/.test(code) || code === '000000') {
    await wait()
    return false
  }
  await continueAsNewUser('phone', phone)
  return true
}
