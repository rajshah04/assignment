import { useEffect, useState } from 'react'
import { Link, useBlocker, useNavigate } from 'react-router-dom'
import { Modal, Tabs } from '../../components/ui/BookingControls'
import { bookingLink } from '../../services/bookings'
import { recommended, zones, type Schedule } from '../../services/schedule'
import { Icon, PageHeader } from './Dashboard'
import { Weekly } from './Weekly'
import { Calendar, Unavailable } from './Unavailable'
import '../../theme/availability.css'

const controls = [
  ['bufferMinutes', 'Break between calls', ' min', [0, 5, 10, 15, 30, 60]],
  ['noticeHours', 'Notice before a booking', ' hours', [0, 2, 6, 12, 24, 48]],
  ['advanceDays', 'Book up to', ' days ahead', [7, 14, 30, 60, 90]],
] as const

function BookingLink() {
  const [copy, setCopy] = useState('Copy')
  const url = 'https://' + bookingLink
  return <div className="av-link"><Icon name="globe" /><span>Your booking page<b>{bookingLink}</b></span>
    <button className="bk-btn" onClick={async () => {
      try { await navigator.clipboard.writeText(url); setCopy('Copied') }
      catch { setCopy('Copy failed') }
      setTimeout(() => setCopy('Copy'), 1800)
    }}>{copy}</button>
    <a className="bk-btn dark" href={url} target="_blank" rel="noreferrer"><Icon name="arrow" />Open</a>
  </div>
}

function EditorTabs({ pricing = false }: { pricing?: boolean }) {
  const navigate = useNavigate()
  const selected = pricing ? 'Pricing' : 'Availability'
  return <Tabs items={['Availability', 'Pricing']} value={selected} label="Booking settings"
    icons={{ Availability: <Icon name="calendar" />, Pricing: <Icon name="price" /> }}
    onChange={item => {
      if (item !== selected) navigate(item === 'Pricing' ? '/bookings/pricing' : '/bookings/availability', { state: { tabSwitch: true } })
    }} />
}

export function Pricing() {
  return <div className="av">
    <Link className="bk-back" to="/bookings">← Bookings</Link>
    <PageHeader title="Availability & pricing" description="Set when people can book you, and what your calls cost." />
    <EditorTabs pricing />
    <section className="bk-hours"><h2>Pricing</h2><p>Coming soon</p></section>
  </div>
}

export function Availability({ savedSchedule, save, busy, saved, error }: {
  savedSchedule: Schedule; save: (value: Schedule) => void; busy: boolean; saved: boolean; error?: string
}) {
  const [draftSchedule, setDraft] = useState(() => structuredClone(savedSchedule))
  const [editing, setEditing] = useState<{ row: number; slot?: number }>()
  const [calendar, setCalendar] = useState(false)
  const { weeklyHours, blocks, rules, zone } = draftSchedule
  const dirty = JSON.stringify(draftSchedule) !== JSON.stringify(savedSchedule)
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && currentLocation.pathname !== nextLocation.pathname)
  const pendingDestination = blocker.state === 'blocked' ? blocker.location : undefined
  const pricing = pendingDestination?.pathname === '/bookings/pricing' && pendingDestination.state?.tabSwitch
  // Only a successful save can make a blocked draft clean.
  useEffect(() => {
    if (!dirty && !busy && blocker.state === 'blocked') blocker.proceed()
  }, [dirty, busy, blocker])
  const change = (patch: Partial<Schedule>) => setDraft({ ...draftSchedule, ...patch })
  const action = editing !== undefined || calendar
  return <div className="av" data-editing={action} data-compact={!!editing || busy || saved}>
    <Link className="bk-back" to="/bookings" onClick={e => { if (busy) e.preventDefault() }}>← Bookings</Link>
    <PageHeader title="Availability & pricing" description="Set when people can book you, and what your calls cost.">
      <div className="bk-actions">
        <label className="av-zone"><Icon name="globe" />{zone}<Icon name="down" />
          <select aria-label="Time zone" value={zone} disabled={busy} onChange={e => change({ zone: e.target.value })}>
            {zones.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <button className="bk-btn dark av-save" disabled={!dirty || busy || calendar || editing?.slot !== undefined}
          aria-busy={busy} onClick={() => save(draftSchedule)}>{busy ? 'Saving…' : 'Save availability'}</button>
      </div>
    </PageHeader>
    <EditorTabs />
    {error && !pendingDestination && <p role="alert">{error}</p>}
    <fieldset className="av-grid" disabled={busy}>
      <Weekly days={weeklyHours} change={days => change({ weeklyHours: days })} editing={editing} setEditing={setEditing} />
      <aside>
        <Unavailable blocks={blocks} open={() => setCalendar(true)} remove={item => change({ blocks: blocks.filter(b => b !== item) })} />
        <section className="av-rules">
          <h2>Booking rules</h2>
          <p>Recommended settings — most creators keep these.</p>
          {controls.map(([key, name, unit, values]) => <label key={key}>{name}
            <span>{rules[key]}{unit}<Icon name="down" />
              <select aria-label={name} value={rules[key]} onChange={e => change({ rules: { ...rules, [key]: Number(e.target.value) } })}>
                {values.map(value => <option key={value} value={value}>{value}{unit}</option>)}
              </select>
            </span>
          </label>)}
          <button onClick={() => change({ rules: { ...recommended } })}>Reset to recommended</button>
        </section>
        {!pendingDestination && !action && !busy && !saved && <section className="av-barter"><h2>Barter collaborations</h2>
          <p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
          <strong>Available to you — under 10,000 Instagram followers</strong>
          <p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
        </section>}
      </aside>
    </fieldset>
    {!saved && <BookingLink />}
    {blocker.state === 'blocked' && <Modal titleId="leave-title" hideClose busy={busy} onClose={blocker.reset}>
      <div className="av-leave">
        <h2 id="leave-title">Save changes to availability?</h2>
        <p>{pricing ? 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'
          : 'You changed your weekly hours. If you leave now, these changes won’t be saved.'}</p>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button className="bk-btn" disabled={busy} onClick={blocker.proceed}>Discard</button>
          <button className="bk-btn dark" disabled={busy} aria-busy={busy} onClick={() => save(draftSchedule)}>
            {busy ? 'Saving…' : pricing ? 'Save availability' : 'Save and leave'}
          </button>
        </footer>
        <button disabled={busy} onClick={blocker.reset}>{pricing ? 'Stay on Availability' : 'Keep editing'}</button>
      </div>
    </Modal>}
    {calendar && !pendingDestination && <Calendar blocks={blocks} close={() => setCalendar(false)} add={item => {
      change({ blocks: [...blocks, item].sort((a,b) => a.start.localeCompare(b.start)) })
      setCalendar(false)
    }} />}
  </div>
}
