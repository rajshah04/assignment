import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'

type ButtonProps = ComponentProps<'button'> & { loading?: boolean }

export function Button({ loading, disabled, children, className = 'primary', ...props }: ButtonProps) {
  return (
    <button {...props} className={'action ' + className} disabled={disabled || loading} aria-busy={loading}>
      {loading && <span className="spinner" aria-hidden />}
      {children}
    </button>
  )
}

export function SocialButton({ provider, ...props }: ButtonProps & { provider: 'Google' | 'Apple' }) {
  return (
    <Button {...props} type="button" className="social">
      {!props.loading && <img alt="" src={'/auth/' + provider.toLowerCase() + '.svg'} />}
      Sign in with {provider}
    </Button>
  )
}

export function BackButton({ to = '/login/phone', label = 'Back to mobile number' }) {
  return <Link to={to} replace aria-label={label} className="self-start"><img src="/auth/back.svg" alt="" /></Link>
}

export function ErrorText({ children, id = 'auth-error' }: { children: string; id?: string }) {
  return (
    <p role="alert" id={id} className="flex items-center gap-space-6 font-inter text-type-5 text-error">
      <img src="/auth/warning.svg" alt="" className="size-space-14" />
      {children}
    </p>
  )
}

export function TextField(props: ComponentProps<'input'>) {
  return <input {...props} className="field w-full px-space-16 text-type-2 placeholder:text-placeholder" />
}
