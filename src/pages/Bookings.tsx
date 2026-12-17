import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useMatch, useNavigate } from 'react-router-dom'
import { Toast } from '../components/ui/BookingControls'
import { Dashboard, FirstVisit } from '../features/bookings/Dashboard'
import { Calls } from '../features/bookings/Calls'
import { Availability } from '../features/bookings/Availability'
import { RequestOverlay } from '../features/bookings/RequestOverlay'
import { bookingService, creator, firstName, price, type Bookings, type Decline, type FanRequest, type Refund } from '../services/bookings'
import '../theme/bookings.css'

type Notice = { text: string; refund?: Refund }

export function BookingsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const match = useMatch('/bookings/requests/:id/*')
  const availability = !!useMatch('/bookings/availability')
  const decline = match?.params['*'] === 'decline'
  const username = creator().username
  const service = useMemo(() => bookingService(username), [username])
  const [data, setData] = useState<Bookings>()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice>()
  const dismiss = useCallback(() => setNotice(undefined), [])
  const current = data?.pending.find(item => item.id === match?.params.id)
  const active = data?.setupComplete ? current : undefined

  useEffect(() => {
    let mounted = true
    service.load().then(saved => { if (mounted) setData(saved) })
    return () => { mounted = false }
  }, [service])

  useEffect(() => {
    if (data && match && !active) navigate('/bookings', { replace: true })
  }, [active, data, match, navigate])

  useEffect(() => {
    if (!match) window.scrollTo(0, 0)
  }, [location.pathname, match])

  async function run(task: () => Promise<Bookings>, success: (saved: Bookings) => void) {
    if (busy) return
    setBusy(true)
    try {
      const saved = await task()
      setData(saved)
      success(saved)
    } catch (error) {
      setData(await service.load())
      navigate('/bookings', { replace: true })
      setNotice({ text: error instanceof Error ? error.message : 'Please try again.' })
    } finally { setBusy(false) }
  }

  function respond(request: FanRequest, details?: Decline) {
    void run(() => service.respond(request.id, details), saved => {
      navigate('/bookings', { replace: true })
      setNotice(details ? {
        text: 'Request declined · ' + firstName(request) + ' is refunded ' + price(request.amount),
        refund: saved.refunds.at(-1),
      } : { text: 'Request accepted' })
    })
  }

  function save(days: boolean[]) {
    void run(() => service.save(days), () => navigate('/bookings', { replace: true }))
  }

  const variant = availability ? 'availability' : !data?.setupComplete ? 'intro'
    : active ? decline ? 'decline' : 'panel' : data.refunds.length ? 'refunded' : 'fans'
  const refund = notice?.refund

  return (
    <Dashboard variant={variant}>
      {!data ? <p role="status">Loading bookings…</p>
        : availability ? <Availability enabled={data.enabled} save={save} busy={busy} />
        : !data.setupComplete ? <FirstVisit />
        : <Calls data={data} active={active} decline={decline} busy={busy} accept={respond} />}
      {active && <RequestOverlay key={location.pathname} request={active} decline={decline} busy={busy}
        close={() => navigate(location.state?.returnTo || '/bookings', { replace: true })}
        openDecline={() => navigate(location.pathname + '/decline', { replace: true, state: { returnTo: location.pathname } })}
        respond={respond} />}
      {notice && !active && !availability && <Toast onDismiss={dismiss} busy={busy}
        onUndo={refund ? () => run(() => service.undo(refund), dismiss) : undefined}>{notice.text}</Toast>}
    </Dashboard>
  )
}
