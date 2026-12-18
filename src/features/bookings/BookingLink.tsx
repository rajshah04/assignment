import { useEffect, useRef, useState } from 'react'
import { creator } from '../../services/auth'
import { Icon } from './Dashboard'

async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    const field = document.createElement('textarea')
    field.value = url
    field.readOnly = true
    field.className = 'sr-only'
    const focus = document.activeElement
    document.body.append(field)
    field.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      field.remove()
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true })
    }
  }
}

export function BookingLink() {
  const link = 'creator.link/' + creator().username
  const [label, setLabel] = useState('Copy')
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    const copied = await copyLink('https://' + link)
    window.clearTimeout(timer.current)
    setLabel(copied ? 'Copied' : 'Retry')
    timer.current = window.setTimeout(() => setLabel('Copy'), 2000)
  }

  return <div className="av-link">
    <Icon name="globe" />
    <span>Your booking page<b title={link}>{link}</b></span>
    <button type="button" className="bk-btn" aria-live="polite" onClick={copy}>{label}</button>
    <a className="bk-btn dark" href="/website" target="_blank" rel="noopener noreferrer">
      <Icon name="arrow" />Open
    </a>
  </div>
}
