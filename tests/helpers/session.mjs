const base = process.env.BASE_URL || 'http://localhost:5173'
const profile = {
  stage: 'complete', firstName: 'Aanya', lastName: 'Kapoor',
  username: 'aanya', email: 'aanya@example.com', photo: '',
}

export const signedIn = {
  cookies: [],
  origins: [{ origin: new URL(base).origin, localStorage: [{ name: 'auth.session', value: JSON.stringify(profile) }] }],
}
