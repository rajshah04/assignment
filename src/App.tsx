import { Landing } from './pages/Landing'
import { Route, Routes } from 'react-router-dom'
import { AuthModal } from './features/auth/AuthModal'
import { Contact } from './features/auth/Contact'
import { Verification } from './features/auth/Verification'
import { Password, Recovery } from './features/auth/Password'
import { Profile } from './features/auth/Profile'
import { Website } from './pages/Website'
import { lazy, Suspense } from 'react'

const BookingsPage = lazy(() => import('./pages/Bookings').then(module => ({ default: module.BookingsPage })))

export default function App() {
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
