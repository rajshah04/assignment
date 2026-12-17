import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Controls'
import { StatusBadge, Tabs } from '../../components/ui/BookingControls'
import { bookingLink, metrics, price, report, type Bookings, type Call, type FanRequest } from '../../services/bookings'
import { Icon, PageHeader } from './Dashboard'

export function Deadline({ request }: { request: FanRequest }) {
  return <StatusBadge tone="urgent"><Icon name="clock" />Respond in {request.deadline}h</StatusBadge>
}

function Metrics() {
  return <div className="bk-metrics">{metrics.map(label =>
    <article key={label}>
      <div><Icon name="radio" /><span>{label}<b>{report.total}</b></span></div>
      <p><Icon name="trend" /><strong>{report.weeklyChange}</strong> from last week</p>
    </article>)}</div>
}

function Avatar({ call, photos }: { call: Call; photos: boolean }) {
  return photos && call.id !== 'meera'
    ? <img className="bk-avatar" src={'/bookings/' + call.id + '.png'} alt="" />
    : <span className="bk-avatar">{call.name[0]}</span>
}

function Upcoming({ calls, photos }: { calls: Call[]; photos: boolean }) {
  return <>
    <h2 className="bk-heading">Upcoming <b>{calls.length}</b></h2>
    <div className="bk-upcoming">{calls.map(call =>
      <article key={call.id}>
        <div className="bk-date">{call.day}<strong>{call.date}</strong></div>
        <Avatar call={call} photos={photos} />
        <div className="bk-call-description"><h3>{call.name}</h3>
          <p><Icon name={call.mode === 'Voice' ? 'phone' : 'video'} />{call.time} · {call.mode} · {call.minutes} min · {price(call.amount)}</p>
        </div>
        {call.day === 'Today' ? <span><Icon name="clock" />Starts in {report.startsIn}</span> : <span className="bk-btn">Details</span>}
        <span aria-hidden className="bk-more">···</span>
      </article>)}</div>
  </>
}

function CallSummary({ after, dialog, next }: { next: Call; after: boolean; dialog: boolean }) {
  const start = next.time.split(' – ')[0] + ' ' + next.time.slice(-2)
  return <aside className="bk-summary">
    {after && <>
      <div className="bk-totals">
        <section><h3><Icon name="bell" />Needs your response</h3><b>{report.pending}</b><small>{report.breakdown}</small></section>
        <section><h3><Icon name="calendar" />Upcoming this week</h3><b>{report.upcoming}</b><small>Next: {next.day}, {start}</small></section>
      </div>
      <section><h3><Icon name="wallet" />Earned from calls · Oct</h3><b>{price(report.earned)}</b><small>{report.monthlyChange} vs September</small></section>
    </>}
    <section className="bk-next">
      <div><StatusBadge>Next call</StatusBadge>in {report.startsIn}</div>
      <div><span className="bk-avatar">{next.name[0]}</span><p><strong>{next.name}</strong>{next.day} · {start} · {next.mode} · {next.minutes} min</p></div>
      <button disabled>Opens at {report.opens}</button>
      <small>You can join 10 minutes before the call.</small>
    </section>
    <section className="bk-agent"><Icon name="spark" /><p>Your AI agent spoke with {report.brands.length} brands — {report.brands.join(' and ')}</p>
      <strong>View all <Icon name="right" /></strong>
    </section>
    {dialog && <section className="bk-share"><h3>Your booking link</h3>
      <p>One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same link and tell us who they are when booking.</p>
      <div><Icon name="link" />{bookingLink}<span className="bk-btn">Copy</span></div>
      <span><Icon name="arrow" /> Preview booking page</span></section>}
  </aside>
}

type Props = {
  data: Bookings
  active?: FanRequest
  decline: boolean
  busy: boolean
  accept: (item: FanRequest) => void
}

export function Calls({ data, active, decline, busy, accept }: Props) {
  const after = !active && data.refunds.length > 0
  const photos = !after && !active
  return <>
    <PageHeader description="Manage 1:1 call requests from fans and brands, and your upcoming calls.">
      <div className="bk-actions">
        <Link className="bk-btn" to="/bookings/availability"><Icon name="calendar" />Manage availability &amp; Pricing</Link>
        {active && <span className="bk-btn dark"><Icon name="shake" />Schedule a brand call</span>}
      </div>
    </PageHeader>
    {!active && <Metrics />}
    <div className="bk-columns">
      <section>
        <div className="bk-tools">
          {active && <Tabs items={['Brands', 'Fans']} value="Fans" />}
          <span>Past calls <Icon name="right" /></span>
        </div>
        <div className="bk-request-heading">
          <h2 className="bk-heading">Needs your response <b>{data.pending.length}</b></h2>
          <p>Unanswered requests expire after 48h, or 2h before the call</p>
        </div>
        <div className="bk-list">{data.pending.map(item => {
          const path = '/bookings/requests/' + item.id
          return <article key={item.id} className="bk-request" data-selected={!decline && item.id === active?.id}>
            <div className="bk-cost"><strong>{price(item.amount)}</strong><Deadline request={item} /></div>
            <div className="bk-fan">
              <Avatar call={item} photos={photos} />
              <div><h3>{item.name}<span><Icon name={item.mode === 'Voice' ? 'phone' : 'video'} />{item.mode} · {item.minutes} min</span></h3>
                <p>{item.handle} · {item.history}</p></div>
            </div>
            <div className="bk-when"><Icon name="calendar" />{item.day}, Oct {item.date} · {item.time}</div>
            {item.competing > 0 && <StatusBadge><Icon name="clock" />1 other request for this time · the first one you accept gets the slot</StatusBadge>}
            {!photos && <p className="bk-excerpt">"{item.message}"</p>}
            <div className="bk-row-actions">
              <Link to={path}>View details <Icon name="right" /></Link>
              <Link className="bk-btn" to={path + '/decline'}>Decline</Link>
              <Button className="bk-btn dark" disabled={busy} onClick={() => accept(item)}>{!photos && <Icon name="check" />}Accept</Button>
            </div>
          </article>
        })}</div>
        <Upcoming calls={data.upcoming} photos={photos} />
      </section>
      <CallSummary next={data.upcoming[0]} after={after} dialog={!!active} />
    </div>
  </>
}
