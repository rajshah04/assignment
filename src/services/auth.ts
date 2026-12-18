const wait = () => new Promise<void>(resolve => setTimeout(resolve, 750))

export const existingEmail = 'raj@example.com'

export async function checkEmail(email: string) {
  await wait()
  localStorage.setItem('auth.email', email)
  return email.toLowerCase() === existingEmail
}

export async function login(email: string, password: string) {
  await wait()
  if (email.toLowerCase() !== existingEmail || password !== 'Raj@1234') return false
  const saved = localStorage.getItem('auth.rajProfile')
  const profile: Session = saved ? JSON.parse(saved) : {
    firstName: 'Raj', lastName: 'Shah', username: 'raj', photo: '',
  }
  finishSession({ ...profile, email: existingEmail })
  return true
}

export async function resetPassword(email: string) {
  await wait()
  localStorage.setItem('auth.email', email)
}

export type ProfileData = { firstName: string; lastName: string; username: string; photo: string }
export const taken = ['raj', 'admin', 'creator']

export async function uploadPhoto(name: string) {
  await wait()
  return navigator.onLine && !name.toLowerCase().includes('fail')
}

export type Session = ProfileData & {
  email?: string
  phone?: string
  website?: { theme: string; font: string }
}

// Direct visits without a signed-in account still support the demo screens.
export const demoCreator: Session = {
  firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', email: 'aanya@example.com', photo: '',
}

export function readSession(): Session | null {
  const session: Session | null = JSON.parse(localStorage.getItem('auth.session') || 'null')
  if (session?.username === 'raj' && !session.email && !session.phone) session.email = existingEmail
  return session
}

export function creator() {
  return readSession() ?? demoCreator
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
  const pending = JSON.parse(localStorage.getItem('auth.pending') || 'null')
  const contact = pending?.method === 'email' ? { email: pending.identifier }
    : pending?.method === 'phone' ? { phone: pending.identifier }
    : pending ? {} : readSession()
  finishSession({ ...contact, ...data, firstName: data.firstName.trim(), lastName: data.lastName.trim() })
}

export function finishSession(profile: Session) {
  localStorage.setItem('auth.session', JSON.stringify(profile))
  if (profile.email === existingEmail) localStorage.setItem('auth.rajProfile', JSON.stringify(profile))
  for (const key of ['pending', 'profile', 'email', 'phone']) localStorage.removeItem('auth.' + key)
}

export async function sendCode(phone: string) {
  await wait()
  localStorage.setItem('auth.phone', phone)
}

export async function continueAsNewUser(method: string, identifier?: string) {
  await wait()
  localStorage.removeItem('auth.session')
  localStorage.removeItem('auth.profile')
  localStorage.setItem('auth.pending', JSON.stringify({ method, identifier, newUser: true }))
}

export async function verifyCode(code: string, phone: string) {
  if (!/^\d{6}$/.test(code) || code === '000000') {
    await wait()
    return false
  }
  await continueAsNewUser('phone', phone)
  return true
}
