import { creator, identity, logout } from '../../services/auth'
import { groups, navigation, activeRoute } from './navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { calendar } from '../../services/clock'
import { type FanRequest, price } from '../../services/bookings'

const paths = {
  price: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 5v2m0 10v2m4-12h-6a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5H8',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M4 7h16M4 17h16M12 2q-9 10 0 20 9-10 0-20',
  shield: 'M4 3h16v8q0 7-8 10-8-3-8-10z',
  home: 'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',
  calendar: 'M3 5h18v16H3zM3 10h18M8 2v5m8-5v5M7 14l2-1v5m3-4q4-3 4 0l-4 4h5',
  chat: 'M4 17a9 9 0 1 1 3 3l-5 2zM8 12h.2m4 0h.2m4 0h.2',
  chart: 'M2 21h20M4 21v-8h5v8M9 21V8h5v13M14 21V3h5v18',
  shake: 'M1 10l4-6 4 2 6-1 4-1 4 7-4 2-5 6-7-2-3-5zM4 12l4-6m11 7-4-8m0 4-4 3q-4-1-1-4l4-3m1 5 4 3m-3 2-4-2m2 4-4-2',
  bolt: 'M14 1 4 13l7 2-1 8 10-13-7-2z',
  media: 'M4 5h17v13H4zM1 8v13h16M5 15l5-5 5 5 2-2 4 4M16 9h1',
  wallet: 'M20 7H4a2 2 0 0 1 0-4h14M2 5v15h20V7ZM16 13h1',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  right: 'm9 4 8 8-8 8', up: 'm4 16 8-8 8 8', down: 'm4 8 8 8 8-8',
  arrow: 'M5 19 19 5M6 5h13v13', check: 'm3 13 5 5L21 5',
  video: 'M2 5h14v14H2zM16 10l6-4v12l-6-4',
  phone: 'M5 2 2 4q0 15 17 18l3-4-5-4-4 2-5-5 2-4Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 5v7l5 2',
  spark: 'M10 2l2 7 7 2-7 2-2 8-2-8-7-2 7-2zM19 1v6m-3-3h6m-3 12v6m-3-3h6',
  radio: 'M5 5q-6 7 0 14M19 5q6 7 0 14M8 8q-4 4 0 8M16 8q4 4 0 8M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  trend: 'm2 18 7-7 4 4 9-10m-6 0h6v6',
  bell: 'M4 17q2-2 2-8a6 6 0 0 1 12 0q0 6 2 8ZM10 20q2 3 4 0',
  link: 'M8 16l8-8M5 12q-6 6 0 9 3 2 7-3m0-12q6-7 9-1 2 3-3 7',
}
export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="bk-icon" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor"
    strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}


export function Dashboard({ children, variant, notifications }: { notifications?: ReactNode; children: ReactNode; variant: string }) {
  const user = creator()
  const { name, contact, initials } = identity(user)
  const website = 'creators.app/' + user.username
  const avatar = user.photo ? <img src={user.photo} alt="" /> : <b>{initials}</b>
  const { pathname } = useLocation()
  const active = activeRoute(pathname)
  const account = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function close(event: PointerEvent) {
      if (account.current && !account.current.contains(event.target as Node)) account.current.open = false
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <div className="dashboard font-geist" data-view={variant}>
      <aside className="bk-sidebar">
        <Link to="/" className="bk-brand"><i />Creators.app</Link>
        <details key={pathname} className="bk-mobile-nav">
          <summary>Menu</summary>
          <nav>{navigation.map(([icon,label,path]) =>
            <Link key={icon} to={path} aria-current={active === path ? 'page' : undefined}>{label}</Link>)}
            <Link to="/bookings/availability">Availability</Link><Link to="/bookings/pricing">Pricing</Link>
            <Link to="/bookings/history">Past calls</Link><Link aria-current={active === '/dashboard/account' ? 'page' : undefined} to="/dashboard/account">Account</Link>
            <Link to="/website">Your website</Link><Link to="/">Landing page</Link>
            <button onClick={logout}>Log out</button>
          </nav>
        </details>
        <div className="bk-nav-title">Your website</div>
        <Link className="bk-site-link" to="/website">
          {avatar}<span title={website}>{website}</span><Icon name="right" />
        </Link>
        <nav>{groups.map(([name, links]) =>
          <section key={name}>
            <h2 className="bk-nav-title">{name}</h2>
            {links.map(([icon, label, path]) => {
              const content = <><Icon name={icon} />{label}{icon === 'shake' && <em>3</em>}</>
              return <Link key={label} aria-current={active === path ? 'page' : undefined}
                aria-label={label} to={path}>{content}</Link>
            })}
          </section>)}</nav>
        <details className="bk-user" ref={account} key={'account-' + pathname} onKeyDown={event => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }
        }}>
          <summary aria-label="Account menu" aria-current={active === '/dashboard/account' ? 'page' : undefined} className="bk-account font-manrope">
            {avatar}
            <div><div title={name}>{name}</div><small title={contact}>{contact}</small></div>
            <span><Icon name="up" /><Icon name="down" /></span>
          </summary>
          <div className="bk-user-actions">
            <Link to="/dashboard/account">Account</Link>
            <button onClick={logout}>Log out</button>
          </div>
        </details>
      </aside>
      <main className="bk-main">{children}</main>
      {notifications}
    </div>
  )
}

export function PageHeader({ title = 'Bookings', description, children }: {
  title?: string; description?: string; children?: ReactNode
}) {
  return <header className="bk-header"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</header>
}

export function ComingSoon() {
  return <section className="bk-coming-soon">
    <h2>Coming soon</h2>
    <p>This section is on the way.</p>
    <Link className="bk-btn dark" to="/bookings">Go to Bookings</Link>
  </section>
}

export function Overview({ now }: { now: number }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  const hour = Number(new Date(now).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }))
  const user = creator()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return <div className="bk-overview">
    <PageHeader title={greeting + ', ' + (user.firstName || identity(user).name)} description="Here’s what’s happening with your page today." />
    {loading ? <div className="bk-skeleton" role="status" aria-label="Loading dashboard">
      {Array.from({ length: 6 }, (_, i) => <section key={i} aria-hidden>
        {Array.from({ length: i < 4 ? 2 : 6 }, (_, j) => <i key={j} />)}
      </section>)}
    </div> : <ComingSoon />}
  </div>
}

export function FirstVisit({ sample }: { sample?: FanRequest }) {
  return <>
    <PageHeader description="Get booked for 1:1 calls by fans and brands." />
    <section className="bk-hero">
      <div className="text-type-92">BOOKINGS · 1:1 CALLS</div>
      <h2 className="text-type-93">Get paid for your time,<br />and let brands come to you</h2>
      <p className="text-type-94">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
      <Link to="/bookings/availability" className="bk-btn">Set up bookings <Icon name="arrow" /></Link>
      <small>Takes about 3 minutes. Nothing goes live until you share your link.</small>
      <div className="bk-orbits" aria-hidden="true">
        {sample && <div className="bk-sample"><div><b>{sample.name[0]}</b><span>{sample.name}<small>{sample.mode} · {sample.minutes} min · {calendar(sample.slot).day} {calendar(sample.slot).start}</small></span>{price(sample.amount)}</div>
          <div><span>Decline</span><span>Accept</span></div></div>}
        <div className="bk-brand-call"><Icon name="shake" />Nike wants a collab call</div>
      </div>
    </section>
    <section className="bk-steps">
      <header><h2 className="text-type-96">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2><i /><i />0 of 2 done</header>
      <div><article><b>1</b><h3>Set your hours &amp; prices</h3>
        <p>Pick when people can book you and what each call costs — all on one page.</p>
        <Link to="/bookings/availability" className="bk-btn dark"><Icon name="calendar" />Set hours &amp; prices</Link>
      </article>
      <article><b>2</b><h3>Let AI take brand calls <small>Optional</small></h3>
        <p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
      </article></div>
    </section>
  </>
}
