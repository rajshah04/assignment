import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useController } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, ErrorText, SocialButton, TextField } from '../../components/ui/Controls'
import { continueAsNewUser, sendCode, checkEmail } from '../../services/auth'

const emailSchema = z.object({ contact: z.string().trim().email('Please enter a valid email address.') })
const phoneSchema = z.object({ contact: z.string().regex(/^\+91 [6-9]\d{4} \d{5}$/) })

function formatPhone(value: string) {
  let digits = value.replace(/\D/g, '')
  if (value.startsWith('+91') || (digits.length === 12 && digits.startsWith('91'))) {
    digits = digits.slice(2)
  }
  digits = digits.slice(0, 10)
  if (!digits) return ''
  return '+91 ' + digits.slice(0, 5) + (digits.length > 5 ? ' ' + digits.slice(5) : '')
}

export function Contact({ phone = false }: { phone?: boolean }) {
  const navigate = useNavigate()
  const [provider, setProvider] = useState('')
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(phone ? phoneSchema : emailSchema),
    mode: 'onBlur',
    defaultValues: { contact: sessionStorage.getItem(phone ? 'auth.phone' : 'auth.email') || '' },
  })
  const { field } = useController({ control, name: 'contact' })
  const contact = field.value
  const error = !phone && contact && errors.contact?.message
  const busy = isSubmitting || !!provider

  async function submit({ contact }: { contact: string }) {
    if (phone) {
      await sendCode(contact)
      navigate('/login/otp')
    } else {
      navigate(await checkEmail(contact) ? '/login/password' : '/register/password')
    }
  }

  async function social(name: string) {
    setProvider(name)
    await continueAsNewUser(name)
    navigate('/profile')
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)}
      data-state={phone ? 'phone' : error ? 'email-error' : contact ? 'email-filled' : 'email'}>
      <section className="contact-body flex flex-col gap-space-24">
        <img className="brand self-center rounded-full" src="/auth/brand.png" alt="" />
        <div className="flex flex-col gap-space-4 text-center">
          <h1 id="title" className="text-type-1">Welcome to Creators.app</h1>
          <p className="text-type-2 text-secondary">Please sign in or sign up below.</p>
        </div>
        <div className="flex justify-between items-center text-type-3">
          <label htmlFor="contact">{phone ? 'Mobile number' : 'Email'}</label>
          <Link className="flex items-center gap-space-6 text-secondary" replace
            to={phone ? '/login/email' : '/login/phone'}>
            <img alt="" className="size-space-16" src={phone ? '/auth/email.svg' : '/auth/mobile.svg'} />
            {phone ? 'Use Email' : 'Use Mobile Number'}
          </Link>
        </div>
        <TextField {...field} id="contact" type={phone ? 'tel' : 'email'} value={contact}
          autoComplete={phone ? 'tel' : 'email'} readOnly={busy}
          placeholder={phone ? '+91 00000 00000' : 'you@email.com'}
          aria-invalid={!!error} aria-describedby={error ? 'auth-error' : undefined}
          onChange={event => {
            field.onChange(phone ? formatPhone(event.target.value) : event.target.value)
          }} />
        {error && <ErrorText>{error}</ErrorText>}
        <Button loading={isSubmitting} disabled={busy || (phone ? !phoneSchema.safeParse({ contact }).success : !contact.trim())}>
          {phone ? 'Send Code' : 'Continue with Email'}
        </Button>
      </section>
      <div className="h-px bg-paint-f0eeeb" />
      {!phone && (
        <section className="socials flex flex-col gap-space-12">
          {(['Google', 'Apple'] as const).map(name => (
            <SocialButton key={name} provider={name} loading={provider === name}
              disabled={busy} onClick={() => social(name)} />
          ))}
        </section>
      )}
    </form>
  )
}
