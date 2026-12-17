import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { BackButton, Button, ErrorText, TextField } from '../../components/ui/Controls'
import { continueAsNewUser, existingEmail, login, resetPassword } from '../../services/auth'

const strong = z.string().min(8).regex(/[a-z]/i).regex(/\d/).regex(/[^a-z0-9\s]/i)
const requirements = 'Use 8+ characters with a mix of letters, numbers & symbols.'

function EmailRow({ email }: { email: string }) {
  return (
    <div className="flex items-center justify-between gap-space-12 text-type-2 rounded-radius-8 bg-paint-f1f0ec h-space-56 px-space-16">
      <span className="truncate">{email}</span>
      <Link to="/login/email" className="text-type-3 text-active">Edit</Link>
    </div>
  )
}

export function Password({ create = false }) {
  const navigate = useNavigate()
  const email = localStorage.getItem('auth.email') || (create ? 'new.creator@example.com' : existingEmail)
  const [visible, setVisible] = useState(false)
  const [password, setPassword] = useState('')
  const [incorrect, setIncorrect] = useState(false)
  const { handleSubmit, formState: { isSubmitting } } = useForm()
  const weak = create && !!password && !strong.safeParse(password).success
  const error = weak ? 'Password must be 8+ characters and include a letter, a number, and a symbol.'
    : incorrect ? 'Incorrect password. Try again or reset it.' : ''

  const submit = handleSubmit(async () => {
    if (!password || weak) return
    if (create) {
      await continueAsNewUser('email', email)
      navigate('/profile')
    } else if (await login(email, password)) navigate('/')
    else setIncorrect(true)
  })

  return (
    <form className="account-step" data-create={create} onSubmit={submit}>
      <BackButton to="/login/email" label="Back to email" />
      <EmailRow email={email} />
      <div className="flex flex-col gap-space-4">
        <h1 id="title" className="text-type-4">{create ? 'Create a password' : 'Enter your password'}</h1>
        <p className="text-secondary text-type-2">{create
          ? "You're creating a new Creators.app account."
          : 'Welcome back! Enter your password to continue.'}</p>
      </div>
      <div className={create ? 'flex flex-col gap-space-12' : 'flex flex-col gap-space-8'}>
        <label htmlFor="password" className="sr-only">Password</label>
        <div className="relative">
          <TextField id="password" type={visible ? 'text' : 'password'} value={password}
            placeholder={create ? 'Create a password' : 'Enter your password'}
            autoComplete={create ? 'new-password' : 'current-password'} aria-invalid={!!error}
            aria-describedby={error ? 'auth-error' : undefined}
            onChange={event => { setIncorrect(false); setPassword(event.target.value) }} />
          <button type="button" className="eye" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
              <path d="M1.5 12C6 3.5 18 3.5 22.5 12C18 20.5 6 20.5 1.5 12Z" /><circle cx="12" cy="12" r="3.75" />
            </svg>
          </button>
        </div>
        {error ? <ErrorText>{error}</ErrorText> : create &&
          <p className="font-inter text-type-5 text-placeholder">{requirements}</p>}
        {!create && <Link to="/reset-password/inbox" className="self-end text-type-3 text-active">Forgot password?</Link>}
      </div>
      <Button disabled={!password || weak} loading={isSubmitting}>{create ? 'Create Account' : 'Log In'}</Button>
    </form>
  )
}

export function Recovery({ inbox = false }) {
  const navigate = useNavigate()
  const email = localStorage.getItem('auth.email') || existingEmail
  const { handleSubmit, formState: { isSubmitting } } = useForm()
  return (
    <form className="account-step" onSubmit={handleSubmit(async () => {
      await resetPassword(email)
      navigate('/reset-password/inbox')
    })}>
      <BackButton to={inbox ? '/login/password' : '/reset-password/inbox'} label={inbox ? 'Back to password' : 'Back to inbox'} />
      <EmailRow email={email} />
      <div className="flex flex-col gap-space-4">
        <h1 id="title" className="text-type-4">{inbox ? 'Check your inbox' : 'Reset your password'}</h1>
        <p className="text-secondary text-type-2 break-words">
          {inbox ? "We've sent a password reset link to " + email + '.' : "We'll send a reset link to the email above."}
        </p>
      </div>
      {inbox ? <>
        <Button type="button" onClick={() => navigate('/login/password')}>Back to Log In</Button>
        <p className="font-inter text-type-18 text-placeholder">Didn't get it? <Link to="/reset-password">Resend link</Link></p>
      </> : <>
        <Button loading={isSubmitting} disabled={!z.email().safeParse(email).success}>Send Reset Link</Button>
      </>}
    </form>
  )
}
