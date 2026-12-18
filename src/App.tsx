import { Landing } from './pages/Landing'
import { clearTabState, existingEmail, readSession } from './services/auth'
import { Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom'
import { AuthModal } from './features/auth/AuthModal'
import { Contact } from './features/auth/Contact'
import { Verification } from './features/auth/Verification'
import { Password, Recovery } from './features/auth/Password'
import { Profile } from './features/auth/Profile'
import { Website } from './pages/Website'
import { lazy, Suspense, useEffect } from 'react'

const BookingsPage = lazy(() => import('./pages/Bookings').then(module => ({ default: module.BookingsPage })))

function RequireLogin({ url }: { url: string }) {
  useEffect(() => {
    sessionStorage.setItem('auth.returnTo', url)
  }, [url])
  return <Navigate replace to="/login/email" />
}

export default function App() {
  const { pathname, search, hash } = useLocation()
  // Check the same decoded path that React Router matches against the routes below.
  const path = (useMatch('/*')?.pathname ?? pathname).toLowerCase().replace(/\/+$/, '')
  const session = readSession()
  const dashboard = /^\/(dashboard|bookings)(\/|$)/.test(path)
  const auth = /^\/(login|register|reset-password)(\/|$)/.test(path)
  const onboarding = path === '/profile' || path === '/website'

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.storageArea !== localStorage || (event.key !== 'auth.session' && event.key !== null)) return
      if (!event.newValue) clearTabState()
      window.location.reload()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  if (!session && (dashboard || onboarding)) {
    return <RequireLogin url={pathname + search + hash} />
  }
  if (session && (dashboard || onboarding || auth)) {
    if (session.stage === 'complete') {
      if (auth || path === '/profile') return <Navigate replace to="/bookings" />
    } else if (path !== '/' + session.stage) {
      return <Navigate replace to={'/' + session.stage} />
    }
  }
  if (auth) {
    const email = sessionStorage.getItem('auth.email')?.toLowerCase()
    const existing = email === existingEmail
    if (path === '/login/otp' && !sessionStorage.getItem('auth.phone')) return <Navigate replace to="/login/phone" />
    if ((path === '/login/password' || path.startsWith('/reset-password')) && !existing)
      return <Navigate replace to="/login/email" />
    if (path === '/register/password' && (!email || existing)) return <Navigate replace to="/login/email" />
  }
  return (
    <Suspense fallback={null}>
      <Landing />
      <Routes>
        <Route path="/dashboard/*" element={<BookingsPage />} />
        <Route path="/bookings/*" element={<BookingsPage />} />
        <Route path="/login/email" element={<AuthModal><Contact key="email" /></AuthModal>} />
        <Route path="/login/phone" element={<AuthModal><Contact key="phone" phone /></AuthModal>} />
        <Route path="/login/otp" element={<AuthModal><Verification /></AuthModal>} />
        <Route path="/login/password" element={<AuthModal><Password /></AuthModal>} />
        <Route path="/register/password" element={<AuthModal><Password create /></AuthModal>} />
        <Route path="/reset-password" element={<AuthModal><Recovery /></AuthModal>} />
        <Route path="/reset-password/inbox" element={<AuthModal><Recovery inbox /></AuthModal>} />
        <Route path="/profile" element={<AuthModal><Profile /></AuthModal>} />
        <Route path="/website" element={<Website />} />
        <Route path="*" element={null} />
      </Routes>
    </Suspense>
  )
}
