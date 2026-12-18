import { useState } from 'react'
import { Modal } from '../../components/ui/BookingControls'
import { calendar, dateOf } from '../../services/clock'
import type { Call } from '../../services/bookings'
import type { Block } from '../../services/schedule'
import { Icon } from './Dashboard'

const date = (iso: string) => new Date(iso + 'T00:00:00Z')
const iso = (value: Date) => value.toISOString().slice(0,10)
function label(value: string, options: Intl.DateTimeFormatOptions) {
  return date(value).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })
}
const short = (value: string) => label(value, { weekday: 'short', month: 'short', day: 'numeric' })
const monthName = (value: string) => label(value, { month: 'short' })
function numbers({ start, end }: Block) {
  return Number(start.slice(-2)) + (start === end ? '' : '–' + (end.slice(0,7) !== start.slice(0,7) ? monthName(end) + ' ' : '') + Number(end.slice(-2)))
}

export function Unavailable({ blocks, remove, open }: { blocks: Block[]; remove: (item: Block) => void; open: () => void }) {
  return <section className="av-unavailable">
    <h2>Unavailable days</h2>
    <p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
    {blocks.map(item => <div key={item.start}>
      <strong><small>{monthName(item.start)}</small>{numbers(item)}</strong>
      <span>{item.privateNote || 'Unavailable'}<small>Unavailable all day</small></span>
      <button aria-label={'Remove ' + item.start} onClick={() => remove(item)}>×</button>
    </div>)}
    <button className="bk-btn" onClick={open}>Add unavailable days</button>
  </section>
}

export function Calendar({ now, calls, blocks, close, add }: { now: number; calls: Call[]; blocks: Block[]; close: () => void; add: (item: Block) => void }) {
  const calendarToday = dateOf(now)
  const [month, setMonth] = useState(calendarToday.slice(0,7) + '-01')
  const [start, setStart] = useState('')
  const [finish, setFinish] = useState('')
  const [privateNote, setNote] = useState('')
  const end = finish || start
  const count = (Date.parse(end) - Date.parse(start)) / 86400000 + 1
  const conflicts = calls.map(c => ({ ...c, date: dateOf(Date.parse(c.slot)), time: calendar(c.slot).start })).filter(call => start <= call.date && call.date <= end)
  const first = date(month)
  function shift(n: number) {
    return iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + n, 1)))
  }
  const last = shift(1)
  const length = (Date.parse(last) - Date.parse(month)) / 86400000
  const overlaps = (a: string, b: string) => blocks.some(item => item.start <= b && item.end >= a)
  function choose(value: string) {
    if (!start || finish || value < start || overlaps(start,value)) {
      setStart(value)
      setFinish('')
    } else setFinish(value)
  }
  return <Modal titleId="av-title" onClose={close}>
    <div className="av-calendar">
      <header><h2 id="av-title">Add unavailable days</h2><p>Pick the days you’re not available. No one can book you on these days.</p></header>
      <section>
        <h3><button aria-label="Previous month" onClick={() => setMonth(shift(-1))}><Icon name="right" /></button>
          {label(month, { month: 'long', year: 'numeric' })}
          <button aria-label="Next month" onClick={() => setMonth(last)}><Icon name="right" /></button></h3>
        <div>{['Mo','Tu','We','Th','Fr','Sa','Su'].map(day => <span key={day}>{day}</span>)}
          {Array.from({ length: (first.getUTCDay() + 6) % 7 }, (_, i) => <i key={i} />)}
          {Array.from({ length }, (_, i) => {
            const value = month.slice(0,8) + String(i+1).padStart(2,'0')
            return <button key={value} aria-label={short(value)} disabled={value < calendarToday || overlaps(value,value)}
              data-past={value < calendarToday} data-start={value === start} data-end={value === end}
              aria-pressed={value >= start && value <= end} onClick={() => choose(value)}>{i+1}</button>
          })}
        </div>
        {blocks.filter(item => item.end >= month && item.start < last).map(item =>
          <small key={item.start}>{monthName(item.start)} {numbers(item)} is already unavailable{item.privateNote && ' (' + item.privateNote + ')'}</small>)}
      </section>
      {start && <strong><Icon name="calendar" />{short(start)}{start !== end && ' – ' + short(end)} · {count} {count === 1 ? 'day' : 'days'} unavailable</strong>}
      <label>Note for yourself (optional)<input value={privateNote} onChange={e => setNote(e.target.value)} /></label>
      {!!conflicts.length && <aside>
        <strong>⚠ {conflicts.length} booked {conflicts.length === 1 ? 'call falls' : 'calls fall'} on these days</strong>
        {conflicts.map(call => <div key={call.id}><b>{call.name}</b>{short(call.date)} · {call.time} · {call.mode}</div>)}
        These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
      </aside>}
      <footer><button className="bk-btn" onClick={close}>Cancel</button>
        <button className="bk-btn dark" disabled={!start} onClick={() => add({ start, end, privateNote })}>Add unavailable days</button></footer>
    </div>
  </Modal>
}

