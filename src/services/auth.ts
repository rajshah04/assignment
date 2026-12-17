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
  finishSession({ firstName: 'Raj', lastName: 'Shah', username: 'raj', photo: '' })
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

export async function saveProfile(data: ProfileData) {
  await wait()
  localStorage.setItem('auth.profile', JSON.stringify(data))
}

type Session = ProfileData & { website?: { theme: string; font: string } }

export function finishSession(profile: Session) {
  localStorage.setItem('auth.session', JSON.stringify(profile))
  for (const key of ['pending', 'profile', 'email', 'phone']) localStorage.removeItem('auth.' + key)
}

export function readProfile(key: 'profile' | 'session'): Session | null {
  return JSON.parse(localStorage.getItem('auth.' + key) || 'null')
}

export async function sendCode(phone: string) {
  await wait()
  localStorage.setItem('auth.phone', phone)
}

export async function continueAsNewUser(method: string, identifier?: string) {
  await wait()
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
