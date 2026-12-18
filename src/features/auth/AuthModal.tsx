import { useEffect, useRef, type ReactNode } from 'react'
import { clearSession } from '../../services/auth'
import { useNavigate } from 'react-router-dom'

export function AuthModal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  function cancel() {
    clearSession()
    navigate('/')
  }
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="auth-modal" aria-labelledby="title"
      onCancel={cancel}
      onClick={event => { if (event.target === event.currentTarget) cancel() }}>
      <div className="auth-card">{children}</div>
    </dialog>
  )
}
