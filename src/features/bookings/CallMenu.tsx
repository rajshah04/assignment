import { useEffect, useId, useRef, useState } from 'react'

export function CallMenu({ name, live, details, cancel }: {
  name: string; live: boolean; details: () => void; cancel: () => void
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const last = useRef(false)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const menu = root.current!
    const buttons = menu.querySelectorAll<HTMLButtonElement>('[role=menuitem]:enabled')
    buttons[last.current ? buttons.length - 1 : 0].focus()
    function outside(event: PointerEvent) {
      if (!menu.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return <div className="bk-more" ref={root}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
    onKeyDown={event => {
      if (event.key === 'Escape') return close()
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=menuitem]:enabled'))
      last.current = event.key === 'ArrowUp' || event.key === 'End'
      if (!open) return setOpen(true)
      const index = buttons.indexOf(event.target as HTMLButtonElement)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
        (index + (last.current ? -1 : 1) + buttons.length) % buttons.length
      buttons[next].focus()
    }}>
    <button ref={trigger} aria-label={'More options for ' + name} aria-haspopup="menu"
      aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => { last.current = false; setOpen(!open) }}>···</button>
    {open && <div role="menu" id={id} aria-label={name}>
      <button role="menuitem" onClick={() => { close(); details() }}>View details</button>
      <button role="menuitem" disabled={live} onClick={() => { close(); cancel() }}>Cancel call</button>
    </div>}
  </div>
}
