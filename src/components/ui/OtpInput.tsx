import { useRef } from 'react'

type Props = {
  digits: string[]
  onChange: (digits: string[]) => void
  invalid: boolean
  disabled: boolean
}

export function OtpInput({ digits, onChange, invalid, disabled }: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  function enter(index: number, value: string) {
    const numbers = value.replace(/\D/g, '')
    if (value && !numbers) return
    const start = numbers.length >= digits.length ? 0 : index
    const next = [...digits]
    next.splice(start, numbers.length || 1, ...(numbers ? numbers.split('') : ['']))
    onChange(next.slice(0, digits.length))
    refs.current[Math.min(start + numbers.length, digits.length - 1)]?.focus()
  }

  return (
    <div className="otp-row flex justify-between">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={node => { refs.current[index] = node }}
          aria-label={'Digit ' + (index + 1)}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'auth-error' : undefined}
          className="field text-center font-inter text-type-20"
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          disabled={disabled}
          onFocus={event => event.target.select()}
          onClick={event => event.currentTarget.select()}
          onChange={event => enter(index, event.target.value)}
          onPaste={event => {
            event.preventDefault()
            enter(index, event.clipboardData.getData('text'))
          }}
          onKeyDown={event => {
            if (event.key === 'Backspace') {
              event.preventDefault()
              enter(!digit && index ? index - 1 : index, '')
            } else if (/^\d$/.test(event.key) && !event.ctrlKey && !event.metaKey) {
              event.preventDefault()
              enter(index, event.key)
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              refs.current[index + (event.key === 'ArrowLeft' ? -1 : 1)]?.focus()
            }
          }}
        />
      ))}
    </div>
  )
}
