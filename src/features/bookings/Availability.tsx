import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { weeklyHours } from '../../services/bookings'
import { PageHeader } from './Dashboard'

export function Availability({ enabled, save, busy }: {
  enabled: boolean[]
  save: (days: boolean[]) => void
  busy: boolean
}) {
  const [days, setDays] = useState(enabled)
  return <>
    <Link className="bk-back" to="/bookings">← Bookings</Link>
    <PageHeader title="Availability" description="Set when people can book you, and what your calls cost.">
      <div className="bk-actions">
        <span className="bk-btn">Asia/Kolkata (IST)</span>
        <Button className="bk-btn dark" disabled={!days.some(Boolean)} loading={busy} onClick={() => save(days)}>Save availability</Button>
      </div>
    </PageHeader>
    <section className="bk-hours">
      <h2>Weekly hours</h2>
      <p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
      {weeklyHours.map(([name, ...slots], i) => <label key={name}>
        <input type="checkbox" checked={days[i]} disabled={busy}
          onChange={() => setDays(days.map((on, index) => index === i ? !on : on))} />
        <strong>{name}</strong>
        {days[i] ? slots.map(slot => <span key={slot}>{slot}</span>) : 'Unavailable'}
      </label>)}
      <p>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
    </section>
  </>
}
