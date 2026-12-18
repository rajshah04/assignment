import { calendar } from '../../services/clock'
import { useState } from 'react'
import { Modal, SidePanel, StatusBadge } from '../../components/ui/BookingControls'
import { Button } from '../../components/ui/Controls'
import { firstName, price, reasons, type Decline, type FanRequest } from '../../services/bookings'
import { Deadline } from './Calls'
import { Icon } from './Dashboard'

type Props = {
  request: FanRequest
  decline: boolean
  close: () => void
  openDecline: () => void
  busy: boolean
  respond: (request: FanRequest, details?: Decline) => void
}

export function RequestOverlay({ request, decline, close, openDecline, busy, respond }: Props) {
  const [reason, setReason] = useState(reasons[0])
  const [message, setMessage] = useState('')
  const [shareLink, setShareLink] = useState(true)
  const name = firstName(request)
  const amount = price(request.amount)
  const date = calendar(request.slot).label
  const mode = request.mode + ' call · ' + request.minutes + ' min'
  const options = { titleId: 'bk-title', busy, onClose: close }

  if (!decline) return (
    <SidePanel {...options}>
      <header>
        <span className="bk-avatar">{name[0]}</span>
        <div><h2 id="bk-title">{request.name}</h2>
          <p>{request.handle} · Fan since {request.since}</p>
          <div className="bk-tags"><StatusBadge>{request.history}</StatusBadge><Deadline request={request} /></div>
        </div>
      </header>
      <section>
        <div className="bk-detail"><Icon name={request.mode === 'Video' ? 'video' : 'phone'} />
          <div>Call<strong>{mode}</strong></div></div>
        <div className="bk-detail"><Icon name="calendar" />
          <div>When<strong>{date} · {request.time} IST</strong>
            {!!request.competing && <small>1 other request for this time — the first one you accept gets the slot</small>}
          </div></div>
        <div className="bk-detail"><Icon name="wallet" />
          <div>Payment<strong>{amount} paid</strong>
            <small>Held safely until you accept. Refunded to {name} automatically if you decline.</small>
          </div></div>
      </section>
      <blockquote><strong>Message from {name}</strong>“{request.message}{request.extra && ' ' + request.extra}”</blockquote>
      <footer>
        <button className="bk-btn danger" disabled={busy} onClick={openDecline}>Decline</button>
        <Button className="bk-btn dark" loading={busy} onClick={() => respond(request)}>Accept</Button>
      </footer>
    </SidePanel>
  )

  return (
    <Modal {...options}>
      <form onSubmit={e => { e.preventDefault(); respond(request, { reason, message, shareLink }) }}>
        <header><h2 id="bk-title">Decline {name}’s request?</h2>
          <p>{date} · {request.time.split(' – ')[0]} {request.time.slice(-2)} · {request.mode} · {request.minutes} min · {amount}</p>
        </header>
        <fieldset>
          <legend>Reason</legend>
          <div>{reasons.map(label => <button type="button" key={label} aria-pressed={label === reason}
            onClick={() => setReason(label)}>{label}</button>)}</div>
        </fieldset>
        <div>
          <label htmlFor="decline-message">Message for {name} <span>(optional)</span></label>
          <p>{name} will see this. A short note on why helps.</p>
          <div className="bk-message">
            <textarea autoFocus id="decline-message" value={message} maxLength={300} onChange={e => setMessage(e.target.value)}
              placeholder={'e.g. “So sorry ' + name + ', I’m travelling that day — would love to chat another time!”'} />
            <small>{message.length} / 300</small>
          </div>
        </div>
        <label className="bk-check"><input type="checkbox" checked={shareLink} onChange={e => setShareLink(e.target.checked)} />
          <span>Send my booking link so {name} can pick another time<small>They’ll see your open times for the next 30 days.</small></span>
        </label>
        <div className="bk-refund"><Icon name="wallet" />{name} gets {request.id === 'priya' ? 'her ' : ''}{amount} back automatically. The slot opens up for others.</div>
        <footer>
          <button className="bk-btn" type="button" disabled={busy} onClick={close}>Cancel</button>
          <Button className="bk-btn red" loading={busy}>Decline request</Button>
        </footer>
      </form>
    </Modal>
  )
}
