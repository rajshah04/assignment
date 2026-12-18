import { creator } from '../../services/auth'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { Modal } from '../../components/ui/BookingControls'
import { firstName, type Call } from '../../services/bookings'
import { minute, timing } from '../../services/clock'
import { Icon } from './Dashboard'

export type Enter = (call: Call) => void

export function NotificationHost({ calls, now, enter, lobbyId, alertScope }: { alertScope?: string; lobbyId?: string; calls: Call[]; now: number; enter: Enter }) {
  const [, refresh] = useState(0)
  for (const call of calls) {
    const { phase, live, mins } = timing(call, now)
    if (!phase || call.joined || (!live && call.id === lobbyId)) continue
    const storage = alertScope ? sessionStorage : localStorage
    const key = ['alert', creator().username, call.id, phase].join('.')
    const alertKey = alertScope ? alertScope + '.' + key : key
    if (Number(storage.getItem(alertKey)) > now) continue
    function hide(until = now + (call.minutes + Math.max(0, mins)) * minute) {
      storage.setItem(alertKey, String(until))
      refresh(n => n + 1)
    }
    const name = firstName(call)
    return <aside key={key} role="alert" className="bk-alert" data-live={live}>
      <button className="bk-close" aria-label="Close notification" onClick={() => hide()} />
      <div><span className="bk-avatar">{name[0]}</span>
        <div><strong>{live ? 'Live now' : 'Starts in ' + mins + ' min'}</strong>
          <h2>{live ? name + ' is waiting — your call has started' : 'Your call with ' + name + ' is coming up'}</h2>
          <p>{call.name} · {call.mode} · {call.minutes} min</p>
        </div>
      </div>
      <footer><button className="bk-btn" onClick={() => hide(live ? Infinity : now + 5 * minute)}>
        {live ? 'Dismiss' : 'Remind me in 5 min'}</button>
        <button className={'bk-btn ' + (live ? 'red' : 'dark')} onClick={() => { hide(); enter(call) }}>
          <Icon name="video" />{live ? 'Join now' : 'Open lobby'}</button>
      </footer>
    </aside>
  }
  return null
}

export function Lobby({ call, now, enter }: { call?: Call; now: number; enter: Enter }) {
  const state = call && timing(call, now)
  return <section className="bk-hours">
    <Link className="bk-back" to="/bookings">← Bookings</Link>
    <h2>Call lobby</h2>
    {call && state && (state.live || state.ready) ? <>
      <p>{call.name} · {call.mode} · {call.minutes} min</p>
      {call.joined ? <p>Joined · Demo call</p> : state.ready ? <p>Starts in {state.countdown}</p>
        : <Button className="bk-btn red" onClick={() => enter(call)}>Join now</Button>}
    </> : <p>This lobby is unavailable.</p>}
  </section>
}

export function CancelCalls({ count, call, busy, close, confirm }: {
  count: number; call?: Call; busy: boolean; close: () => void; confirm: () => void
}) {
  return <Modal titleId="cancel-title" busy={busy} onClose={close}>
    <h2 id="cancel-title">{call ? 'Cancel call with ' + call.name + '?' : 'Cancel all upcoming calls?'}</h2>
    {call ? <p className="bk-warning">{call.mode} · {call.minutes} min · {call.time} IST. Your other calls won’t change.</p>
      : <p className="bk-warning">This will cancel {count} upcoming {count === 1 ? 'call' : 'calls'}. Pending requests and live calls won’t change.</p>}
    <footer><button className="bk-btn" disabled={busy} onClick={close}>{call ? 'Keep call' : 'Keep calls'}</button>
      <Button className="bk-btn red" loading={busy} onClick={confirm}>Confirm cancellation</Button></footer>
  </Modal>
}

