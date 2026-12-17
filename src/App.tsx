import { Landing } from './pages/Landing'
import { Route, Routes } from 'react-router-dom'
import { AuthModal } from './features/auth/AuthModal'
import { Contact } from './features/auth/Contact'
import { Verification } from './features/auth/Verification'

export default function App() {
  return (
    <>
      <Landing />
      <Routes>
        <Route path="/login/email" element={<AuthModal><Contact key="email" /></AuthModal>} />
        <Route path="/login/phone" element={<AuthModal><Contact key="phone" phone /></AuthModal>} />
        <Route path="/login/otp" element={<AuthModal><Verification /></AuthModal>} />
        <Route path="*" element={null} />
      </Routes>
    </>
  )
}
