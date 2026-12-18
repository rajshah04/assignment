import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { Modal } from '../../components/ui/BookingControls'
import { creator, firstName, type Call } from '../../services/bookings'
import { minute, timing } from '../../services/clock'
import { Icon, PageHeader } from './Dashboard'

export type Enter = (call: Call) => void

export function NotificationHost({ calls, now, enter, lobbyId }: { lobbyId?: string; calls: Call[]; now: number; enter: Enter }) {
  const [, refresh] = useState(0)
  for (const call of calls) {
    const { phase, live, mins } = timing(call, now)
    if (!phase || call.joined || (!live && call.id === lobbyId)) continue
    const key = ['alert', creator().username, call.id, call.slot, phase].join('.')
    if (Number(localStorage.getItem(key)) > now) continue
    function hide(until = Infinity) {
      localStorage.setItem(key, String(until))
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

export function Overview() {
  return <div className="bk-overview">
    <PageHeader title={'Good afternoon, ' + creator().firstName} description="Here’s what’s happening with your page today." />
    <div aria-hidden>{Array.from({ length: 6 }, (_, i) => <section key={i}>
      {Array.from({ length: i < 4 ? 2 : 6 }, (_, j) => <i key={j} />)}
    </section>)}</div>
  </div>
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

export function CancelCalls({ count, busy, close, confirm }: {
  count: number; busy: boolean; close: () => void; confirm: () => void
}) {
  return <Modal titleId="cancel-title" busy={busy} onClose={close}>
    <h2 id="cancel-title">Cancel all upcoming calls?</h2>
    <p className="bk-warning">This will cancel {count} upcoming {count === 1 ? 'call' : 'calls'}. Pending requests and live calls won’t change.</p>
    <footer><button className="bk-btn" disabled={busy} onClick={close}>Keep calls</button>
      <Button className="bk-btn red" loading={busy} onClick={confirm}>Confirm cancellation</Button></footer>
  </Modal>
}

