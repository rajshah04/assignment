import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

export function AuthModal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="auth-modal" aria-labelledby="title"
      onCancel={() => navigate('/')}
      onClick={event => { if (event.target === event.currentTarget) navigate('/') }}>
      <div className="auth-card">{children}</div>
    </dialog>
  )
}
