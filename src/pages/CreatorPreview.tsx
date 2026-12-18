import { demoCreator, identity, type Session } from '../services/auth'
import { useRef } from 'react'
import hero from '../assets/preview/hero.png'
import avatar from '../assets/preview/avatar.jpg'

const icons = {
  image: 'M3 4.5h18v15H3z M3 16l6-6 9.5 9.5 M14 15l3-3 4 4 M15 8h.5v.5H15z',
  card: 'M2.5 5h19v14h-19z M3 9h18 M11 15h2 M16 15h3',
  link: 'M10 14l4-4 M9 8l3-3a5 5 0 0 1 7 7l-3 3 M15 16l-3 3a5 5 0 0 1-7-7l3-3',
  plane: 'M2 10l20-7-7 19-4-9z M11 13l6-6',
  tick: 'M12 2l3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1z M8 12l3 3 5-6',
  down: 'M5 9l7 7 7-7',
  pin: 'M15 2l7 7-4 1-4 5-1 5-9-9 5-1 5-4z M8 16l-6 6',
}

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={icons[name]} />
    </svg>
  )
}

function CreatorCard({ profile }: { profile: Session | null }) {
  const name = profile ? identity(profile).name : 'Maya Chen'
  return (
    <div className="creator-column">
      <section className="creator-card">
        <img className="creator-hero" alt="" src={hero} />
        {profile && !profile.photo
          ? <span className="creator-avatar">{identity(profile).initials}</span>
          : <img className="creator-avatar" alt="" src={profile?.photo || avatar} />}
        <h3 className="text-type-25"><span title={name}>{name}</span> <Icon name="tick" /></h3>
        <p className="text-type-26">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time <strong>see more</strong></p>
        <div className="creator-actions text-type-24">
          <span className="accent">Send Enquiry</span><span>Connect <Icon name="down" /></span>
        </div>
      </section>
      <section className="highlights">
        <h3 className="text-type-28">Highlights</h3>
        <div className="text-type-29">
          {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tip'].map(label => <span key={label}>{label}</span>)}
        </div>
      </section>
    </div>
  )
}

function PostImages({ more = false }) {
  return (
    <div className={more ? 'post-images more' : 'post-images'}>
      {Array.from({ length: more ? 5 : 3 }, (_, i) => (
        <span key={i}>{i === 4 ? <b className="text-type-33">+3</b> : <Icon name="image" />}</span>
      ))}
    </div>
  )
}

function Feed() {
  return (
    <section className="feed">
      <div className="filters text-type-30"><span>All</span><span>Members Only</span><span>Public</span></div>
      <h3 className="text-type-31">Recent</h3>
      <article>
        <div className="post-time text-type-32"><Icon name="pin" /><strong>Pinned</strong> 1h ago</div>
        <PostImages more />
        <p>Sunday market haul + what’s in my studio bag this week</p>
      </article>
      <article>
        <div className="post-time text-type-32">2h ago</div>
        <p>Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...</p>
        <strong className="text-type-30">see more</strong>
      </article>
      <article>
        <div className="post-time text-type-32">5h ago</div>
        <PostImages />
        <p>Studio shoot</p>
      </article>
      <div className="post-time text-type-32">18h ago</div>
    </section>
  )
}

function Offers() {
  return (
    <section className="offers">
      <div className="upcoming">
        <span className="text-type-36">UPCOMING EVENT</span>
        <h3 className="text-type-38">Live Q&amp;A: Building a Slow Morning Routine</h3>
        <p className="text-type-37">Sun, Aug 24 · 7:00 PM</p>
        <strong className="text-type-35">Set Reminder</strong>
      </div>
      <div className="carousel-dots"><i /><i /><i /></div>
      <h3 className="text-type-28">Subscriptions <span className="text-type-35">View all ›</span></h3>
      {[['Community', '199', 'Community posts & Lives'], ['Inner Circle', '599', 'Everything + 1:1 access']].map(([plan, price, info]) =>
        <article key={plan}>
          <h4 className="text-type-23">{plan}</h4>
          <p className="text-type-33">₹{price}<small className="text-type-32"> /mo</small></p>
          <div className="text-type-32">{info}</div>
          <span className="accent text-type-24">Subscribe</span>
        </article>
      )}
    </section>
  )
}

export function CreatorPreview({ profile, font }: { profile: Session | null; font: string }) {
  const website = 'creators.app/' + (profile ?? demoCreator).username
  const viewport = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  function scroll() {
    const view = viewport.current!
    const track = thumb.current!.parentElement!
    const padding = parseFloat(getComputedStyle(track).paddingTop)
    const distance = track.clientHeight - thumb.current!.offsetHeight - padding * 2
    thumb.current!.style.transform = 'translateY(' + distance * view.scrollTop / Math.max(1, view.scrollHeight - view.clientHeight) + 'px)'
  }
  function seek(y: number) {
    const view = viewport.current!
    const bounds = thumb.current!.parentElement!.getBoundingClientRect()
    const size = thumb.current!.offsetHeight + 2 * parseFloat(getComputedStyle(thumb.current!.parentElement!).paddingTop)
    view.scrollTop = (y - bounds.top - size / 2) / (bounds.height - size) * (view.scrollHeight - view.clientHeight)
  }

  return (
    <section className="browser" aria-label="Website preview">
      <div className="browser-bar">
        <i /><i /><i /><span className="text-type-5" title={website}>{website}</span>
      </div>
      <div className="preview-window">
        <div className="preview-scroll" ref={viewport} onScroll={scroll} tabIndex={0}
          role="region" aria-label="Creator page" data-font={font}>
          <div className="preview-nav text-type-23">
            <span>Home</span><span>Exclusive</span>
            <span>Log In</span><span className="accent">Join</span><span><Icon name="plane" /></span>
          </div>
          <div className="preview-columns"><CreatorCard profile={profile} /><Feed /><Offers /></div>
        </div>
        <div className="preview-track" aria-hidden
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientY) }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientY) }}>
          <span ref={thumb} />
        </div>
      </div>
    </section>
  )
}
