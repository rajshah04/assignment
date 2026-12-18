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

export function Tabs({ items, value, onChange, icons, label = "Booking type" }: { icons?: Record<string, ReactNode>; label?: string; items: string[]; value: string; onChange?: (item: string) => void }) {
  return (
    <div className="bk-tabs" role="group" aria-label={label}>
      {items.map(item => <button key={item} type="button" aria-pressed={item === value}
        disabled={!onChange} onClick={() => onChange?.(item)}>{icons?.[item]}{item}</button>)}
    </div>
  )
}
