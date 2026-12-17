import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackButton, Button, ErrorText } from '../../components/ui/Controls'
import { OtpInput } from '../../components/ui/OtpInput'
import { sendCode, verifyCode } from '../../services/auth'

const empty = () => Array<string>(6).fill('')

export function Verification() {
  const phone = localStorage.getItem('auth.phone') || '+91 98765 43210'
  const [digits, setDigits] = useState(empty)
  const [seconds, setSeconds] = useState(30)
  const [expires, setExpires] = useState(() => Date.now() + 30000)
  const [invalid, setInvalid] = useState(false)
  const [busy, setBusy] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expires - Date.now()) / 1000))
      setSeconds(remaining)
      if (!remaining) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [expires])

  async function resend() {
    setBusy('resend')
    await sendCode(phone)
    setDigits(empty())
    setInvalid(false)
    setSeconds(30)
    setExpires(Date.now() + 30000)
    setBusy('')
  }

  async function verify() {
    if (busy || digits.includes('')) return
    setBusy('verify')
    if (await verifyCode(digits.join(''), phone)) navigate('/profile')
    else {
      setInvalid(true)
      setBusy('')
    }
  }

  return (
    <form className="verification flex flex-col gap-space-24" data-state={invalid ? 'otp-error' : 'otp'}
      onSubmit={event => { event.preventDefault(); void verify() }}>
      <div className="flex"><BackButton /></div>
      <div className="flex flex-col gap-space-4">
        <h1 id="title" className="text-type-4">Enter verification code</h1>
        <p className="text-type-2 text-secondary">We sent a 6-digit code to {phone}.</p>
      </div>
      <OtpInput digits={digits} invalid={invalid} disabled={!!busy}
        onChange={next => { setInvalid(false); setDigits(next) }} />
      {invalid && <ErrorText>{"That code didn't match. Try again."}</ErrorText>}
      <div className="flex justify-center gap-space-4 text-type-15">
        <span className="text-secondary">Didn't get a code?</span>
        {seconds ? <span>Resend in 00:{String(seconds).padStart(2, '0')}</span> :
          <button type="button" disabled={!!busy} onClick={resend}>{busy === 'resend' ? 'Sending…' : 'Resend'}</button>}
      </div>
      <Button disabled={!!busy || digits.includes('')} loading={busy === 'verify'}>Verify</Button>
    </form>
  )
}
