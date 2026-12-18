import { useEffect, useRef, type ReactNode } from 'react'
import { toastDuration } from '../../services/bookings'

type OverlayProps = {
  titleId: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
  hideClose?: boolean
}

export function Modal({ titleId, children, onClose, busy, panel, hideClose }: OverlayProps & { panel?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog className={panel ? 'bk-panel' : 'bk-modal'} ref={ref} aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); if (!busy) onClose() }}
      onClick={e => { if (e.target === ref.current && !busy) onClose() }}>
      <div className="bk-overlay-content">
        {!hideClose && <button className="bk-close" disabled={busy} type="button" aria-label="Close" onClick={onClose} />}
        {children}
      </div>
    </dialog>
  )
}

export function SidePanel(props: OverlayProps) {
  return <Modal {...props} panel />
}

export function Toast({ children, onDismiss, onUndo, success, busy, duration = toastDuration }: {
  children: ReactNode; onDismiss: () => void; onUndo?: () => void; success?: boolean; busy?: boolean; duration?: number
}) {
  useEffect(() => {
    if (busy) return
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [onDismiss, busy, duration])
  return (
    <div role="status" className="bk-toast">
      {(onUndo || success) && <span aria-hidden />}{children}
      {onUndo && <button disabled={busy} onClick={onUndo}>{busy ? 'Restoring…' : 'Undo'}</button>}
    </div>
  )
}

export function StatusBadge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'orange' }) {
  return <span className="bk-badge" data-tone={tone}>{children}</span>
}

type TabsProps = {
  items: string[]
  value: string
  onChange: (item: string) => void
  icons?: Record<string, ReactNode>
  label?: string
  panelPrefix?: string
}

export function Tabs({ items, value, onChange, icons, label = 'Booking type', panelPrefix }: TabsProps) {
  return (
    <div className="bk-tabs" role={panelPrefix ? 'tablist' : 'group'} aria-label={label}>
      {items.map((item, index) => {
        const selected = item === value
        const id = panelPrefix + '-' + item.toLowerCase()
        return <button key={item} type="button"
          role={panelPrefix ? 'tab' : undefined}
          id={panelPrefix ? id + '-tab' : undefined}
          aria-controls={panelPrefix ? id : undefined}
          aria-selected={panelPrefix ? selected : undefined}
          aria-pressed={panelPrefix ? undefined : selected}
          tabIndex={!panelPrefix || selected ? 0 : -1}
          onKeyDown={event => {
            if (!panelPrefix) return
            const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: items.length - 1 }[event.key]
            if (next === undefined) return
            event.preventDefault()
            const target = (next + items.length) % items.length
            event.currentTarget.parentElement?.querySelectorAll('button')[target].focus()
            onChange(items[target])
          }}
          onClick={() => onChange(item)}>{icons?.[item]}{item}</button>
      })}
    </div>
  )
}
