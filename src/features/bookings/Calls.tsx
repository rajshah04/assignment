import { creator } from '../../services/auth'
import { CallMenu } from './CallMenu'
import { useState } from 'react'
import { calendar, timing, minute, midnight, day as dayMs } from '../../services/clock'
import type { Enter } from './CallAlerts'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { SidePanel, StatusBadge, Tabs } from '../../components/ui/BookingControls'
import { metrics, price, report, type Bookings, type Call, type FanRequest } from '../../services/bookings'
import { Icon, PageHeader } from './Dashboard'

export function Deadline({ request, now }: { request: FanRequest; now: number }) {
  const left = Math.ceil((request.deadline - now) / minute)
  return <StatusBadge tone="orange"><Icon name="clock" />Respond in {left < 60 ? left + 'm' : Math.ceil(left / 60) + 'h'}</StatusBadge>
}

function Metrics() {
  return <div className="bk-metrics">{metrics.map(label =>
    <article key={label}>
      <div><Icon name="radio" /><span>{label}<b>{report.total}</b></span></div>
      <p><Icon name="trend" /><strong>{report.weeklyChange}</strong> from last week</p>
    </article>)}</div>
}

function Avatar({ call, photos }: { call: Call; photos: boolean }) {
  return photos && ['priya','rohan','kabir','ananya'].includes(call.id)
    ? <img className="bk-avatar" src={'/bookings/' + call.id + '.png'} alt="" />
    : <span className="bk-avatar">{call.name[0]}</span>
}

function Upcoming({ calls, photos, now, enter, cancel }: { now: number; enter: Enter; cancel: (call?: Call) => void; calls: Call[]; photos: boolean }) {
  const [selected, setSelected] = useState<Call>()
  return <>
    {selected && <SidePanel titleId="call-title" onClose={() => setSelected(undefined)}>
      <header><h2 id="call-title">{selected.name}</h2>
        <p>{calendar(selected.slot, now).label} · {selected.time} IST</p></header>
      <p className="bk-warning">{selected.mode} · {selected.minutes} min · {price(selected.amount)}</p>
      <footer><button className="bk-btn" onClick={() => setSelected(undefined)}>Done</button></footer>
    </SidePanel>}
    <h2 className="bk-heading">Upcoming <b>{calls.length}</b></h2>
    {!calls.length && <p>No upcoming calls</p>}
    {!!calls.length && <div className="bk-upcoming">{calls.map(call => {
      const date = calendar(call.slot, now)
      const { ready, live, countdown } = timing(call, now)
      return (
      <article key={call.id} data-slot={call.slot}>
        <div className="bk-date">{date.day}<strong>{date.date}</strong></div>
        <Avatar call={call} photos={photos} />
        <div className="bk-call-description"><h3>{call.name}</h3>
          <p><Icon name={call.mode === 'Voice' ? 'phone' : 'video'} />{call.time} · {call.mode} · {call.minutes} min · {price(call.amount)}</p>
        </div>
        {ready || live ? <div className="bk-join" data-live={live}>
          <span>{live ? 'Live' : <><Icon name="clock" />Starts in {countdown}</>}</span>
          <button className={'bk-btn ' + (live ? 'red' : 'dark')} onClick={() => enter(call)}>
            <Icon name="video" />{live ? 'Join now' : 'Join'}</button>
        </div> : call === calls[0] ? <span><Icon name="clock" />Starts in {countdown}</span> : <button className="bk-btn" onClick={() => setSelected(call)}>Details</button>}
        <CallMenu name={call.name} live={live} details={() => setSelected(call)} cancel={() => cancel(call)} />
      </article>)
    })}</div>}
    {calls.some(call => Date.parse(call.slot) > now) && <button className="bk-cancel" onClick={() => cancel()}>Cancel all upcoming calls</button>}
  </>
}

function CallSummary({ data, after, dialog, next, now, enter }: { now: number; enter: Enter; data: Bookings; next: Call; after: boolean; dialog: boolean }) {
  const { ready, live, mins, countdown, opens } = timing(next, now)
  const name = next.name.split(' ')[0]
  const { today, label, start } = calendar(next.slot, now)
  const day = today ? 'Today' : label
  const month = new Date(midnight(now) + 12 * 60 * minute)
  const previous = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1))
  return <aside className="bk-summary">
    {after && <>
      <div className="bk-totals">
        <section><h3><Icon name="bell" />Needs your response</h3><b>{String(data.pending.length).padStart(2,'0')}</b><small>{data.pending.length} from fans</small></section>
        <section><h3><Icon name="calendar" />Upcoming this week</h3><b>{String(data.upcoming.filter(c => Date.parse(c.slot) < midnight(now) + 7 * dayMs).length).padStart(2,'0')}</b><small>Next: {day}, {start}</small></section>
      </div>
      <section><h3><Icon name="wallet" />Earned from calls · {month.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}</h3><b>{price(report.earned)}</b><small>{report.monthlyChange} vs {previous.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })}</small></section>
    </>}
    <section className="bk-next">
      <div><StatusBadge>{live ? 'Live now' : 'Next call'}</StatusBadge>{live ? mins === 0 ? 'Just started' : 'Started ' + -mins + ' min ago' : 'in ' + countdown}</div>
      <div><span className="bk-avatar">{next.name[0]}</span><p><strong>{next.name}</strong>{day} · {start} · {next.mode} · {next.minutes} min</p></div>
      {ready || live ? <button data-live={live} onClick={() => enter(next)}>{live ? 'Join now' : 'Join call'}</button>
        : <button disabled>Opens at {opens}{!today && ' · ' + label}</button>}
      <small>{live ? name + ' is waiting for you.' : ready ? 'Check your camera and mic in the lobby before ' + name + ' joins.' : 'You can join 10 minutes before the call.'}</small>
    </section>
    <section className="bk-agent"><Icon name="spark" /><p>Your AI agent spoke with {report.brands.length} brands — {report.brands.join(' and ')}</p>
      <Link to="/bookings/brands"><strong>View all <Icon name="right" /></strong></Link>
    </section>
    {dialog && <section className="bk-share"><h3>Your booking link</h3>
      <p>One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same link and tell us who they are when booking.</p>
      <div><Icon name="link" />creator.link/{creator().username}<span className="bk-btn">Copy</span></div>
      <span><Icon name="arrow" /> Preview booking page</span></section>}
  </aside>
}

type Props = {
  now: number
  enter: Enter
  cancel: (call?: Call) => void
  brands: boolean
  bulk: boolean
  data: Bookings
  active?: FanRequest
  decline: boolean
  busy: boolean
  accept: (item: FanRequest) => void
}

function PastCalls() {
  return <span><Link to="/bookings/history">Past calls</Link><Icon name="right" /></span>
}

export function Calls({ brands, ...props }: Props) {
  const { active } = props
  const navigate = useNavigate()
  const selected = brands ? 'Brands' : 'Fans'
  return <>
    <PageHeader description="Manage 1:1 call requests from fans and brands, and your upcoming calls.">
      <div className="bk-actions">
        <Link className="bk-btn" to="/bookings/availability"><Icon name="calendar" />Manage availability &amp; Pricing</Link>
        {active && <span className="bk-btn dark"><Icon name="shake" />Schedule a brand call</span>}
      </div>
    </PageHeader>
    <div className="bk-tools bk-types">
      <Tabs items={['Brands', 'Fans']} value={selected} panelPrefix="bookings"
        onChange={item => {
          if (item !== selected) navigate(item === 'Brands' ? '/bookings/brands' : '/bookings')
        }} />
      {(active || props.bulk) && <PastCalls />}
    </div>
    <section role="tabpanel" id="bookings-brands" aria-labelledby="bookings-brands-tab" hidden={!brands} tabIndex={0}>
      {brands && <div className="bk-brand-empty">
        <h2>No brand requests yet</h2>
        <p>Share your booking link with brands to receive collaboration requests here.</p>
      </div>}
    </section>
    <div role="tabpanel" id="bookings-fans" aria-labelledby="bookings-fans-tab" hidden={brands}>
      {!brands && <FanCalls {...props} />}
    </div>
  </>
}

function FanCalls({ data, active, decline, busy, accept, now, enter, cancel, bulk }: Omit<Props, 'brands'>) {
  const after = !active && data.refunds.length > 0
  const first = data.upcoming[0]
  const joining = first && !!timing(first, now).phase
  const photos = !after && !active && !joining && !bulk
  return <>
    {!active && !bulk && <Metrics />}
    <div className="bk-columns">
      <section>
        {!active && !bulk && <div className="bk-tools"><PastCalls /></div>}
        <div className="bk-request-heading">
          <h2 className="bk-heading">Needs your response <b>{data.pending.length}</b></h2>
          <p>Unanswered requests expire after 48h, or 2h before the call</p>
        </div>
        <div className="bk-list">{data.pending.map(item => {
          const path = '/bookings/requests/' + item.id
          return <article key={item.id} className="bk-request" data-slot={item.slot} data-requested={item.requestedAt} data-selected={!decline && item.id === active?.id}>
            <div className="bk-cost"><strong>{price(item.amount)}</strong><Deadline now={now} request={item} /></div>
            <div className="bk-fan">
              <Avatar call={item} photos={photos} />
              <div><h3>{item.name}<span><Icon name={item.mode === 'Voice' ? 'phone' : 'video'} />{item.mode} · {item.minutes} min</span></h3>
                <p>{item.handle} · {item.history}</p></div>
            </div>
            <div className="bk-when"><Icon name="calendar" />{calendar(item.slot, now).label} · {item.time}</div>
            {item.competing > 0 && <StatusBadge><Icon name="clock" />1 other request for this time · the first one you accept gets the slot</StatusBadge>}
            {(after || active) && <p className="bk-excerpt">"{item.message}"</p>}
            <div className="bk-row-actions">
              <Link to={path}>View details <Icon name="right" /></Link>
              <Link className="bk-btn" to={path + '/decline'}>Decline</Link>
              <Button className="bk-btn dark" disabled={busy} onClick={() => accept(item)}>{(after || active) && <Icon name="check" />}Accept</Button>
            </div>
          </article>
        })}</div>
        <Upcoming now={now} enter={enter} cancel={cancel} calls={data.upcoming} photos={photos} />
      </section>
      {first && <CallSummary data={data} now={now} enter={enter} next={first} after={after} dialog={!!active} />}
    </div>
  </>
}

export function History({ calls }: { calls: Call[] }) {
  return <>
    <Link className="bk-back" to="/bookings">← Bookings</Link>
    <PageHeader title="Past calls" />
    <div className="bk-upcoming">{calls.map(call => <article key={call.id} data-slot={call.slot}>
      <div className="bk-call-description"><h3>{call.name}</h3>
        <p>{calendar(call.slot).label} · {call.time} IST · {call.mode} · {call.minutes} min · {price(call.amount)}</p>
      </div>
      <StatusBadge>Completed</StatusBadge>
    </article>)}</div>
  </>
}
