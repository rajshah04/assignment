const wait = () => new Promise<void>(resolve => setTimeout(resolve, 750))

export async function sendCode(phone: string) {
  await wait()
  localStorage.setItem('auth.phone', phone)
}

export async function continueAsNewUser(method: string, identifier?: string) {
  await wait()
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
