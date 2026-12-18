import { navigation } from '../features/bookings/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useMatch, useNavigate } from 'react-router-dom'
import { Toast } from '../components/ui/BookingControls'
import { Dashboard, FirstVisit, PageHeader, Overview, ComingSoon } from '../features/bookings/Dashboard'
import { Calls } from '../features/bookings/Calls'
import { Availability, Pricing } from '../features/bookings/Availability'
import { RequestOverlay } from '../features/bookings/RequestOverlay'
import { bookingService, creator, firstName, price, type Call, type Bookings, type Decline, type FanRequest, type Refund } from '../services/bookings'
import { useClock, timing } from '../services/clock'
import { NotificationHost, CancelCalls, Lobby } from '../features/bookings/CallAlerts'
import '../theme/bookings.css'
import '../theme/calls.css'

type Notice = { text: string; availability?: boolean; refund?: Refund }

export function BookingsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const home = !!useMatch('/dashboard')
  const lobby = useMatch('/bookings/lobby/:id')
  const bulk = !!useMatch('/bookings/upcoming')
  const [confirming, setConfirming] = useState<Call | 'all'>()
  const match = useMatch('/bookings/requests/:id/*')
  const availability = !!useMatch('/bookings/availability')
  const pricing = !!useMatch('/bookings/pricing')
  const path = location.pathname.replace(/\/$/, '')
  const placeholder = path === '/bookings/history' ? 'Past calls' : path === '/dashboard/account' ? 'Account'
    : navigation.find(([icon,, route]) => icon !== 'home' && icon !== 'calendar' && route === path)?.[1]
  const decline = match?.params['*'] === 'decline'
  const username = creator().username
  const service = useMemo(() => bookingService(username), [username])
  const [data, setData] = useState<Bookings>()
  const { now, currentTime, alertScope } = useClock(new URLSearchParams(location.search).get('now'), data?.anchor)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState<string>()
  const [notice, setNotice] = useState<Notice>()
  const dismiss = useCallback(() => setNotice(undefined), [])
  useEffect(() => {
    if (notice?.availability && !availability) {
      const timer = setTimeout(dismiss, 0)
      return () => clearTimeout(timer)
    }
  }, [notice, availability, dismiss])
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

  async function run(task: () => Promise<Bookings>, success: (saved: Bookings) => void, taskType?: 'save') {
    if (busy) return
    setBusy(true)
    try {
      const saved = await task()
      setData(saved)
      success(saved)
    } catch (error) {
      setConfirming(undefined)
      if (taskType === 'save') {
        setSaveError('Could not save availability. Please try again.')
        return
      }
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

  function save(schedule: Bookings['savedSchedule']) {
    setSaveError(undefined)
    void run(() => service.save(schedule), () => setNotice({ availability: true, text: 'Availability saved · Your booked calls stay as they are' }), 'save')
  }

  // Setup controls the list view, not scheduled alerts or their lobby links.
  const upcoming = data?.upcoming.filter(call => !timing(call, now).ended) ?? []
  const future = upcoming.filter(call => Date.parse(call.slot) > now)
  const joining = upcoming[0] && timing(upcoming[0], now).phase
  function enter(call: typeof upcoming[number]) {
    const open = () => navigate('/bookings/lobby/' + call.id + location.search)
    if (timing(call, now).live && !call.joined) void run(() => service.join(call.id, currentTime), open)
    else open()
  }
  const single = confirming === 'all' ? undefined : confirming
  function cancel() {
    void run(() => service.cancelUpcoming(single ? [single.id] : future.map(call => call.id), currentTime), () => {
      setConfirming(undefined)
      if (!single) navigate('/bookings' + location.search, { replace: true })
      setNotice({ text: single ? 'Call with ' + single.name + ' cancelled' : 'Upcoming calls cancelled' })
    })
  }

  const variant = home || lobby ? 'overview' : availability ? 'availability' : !data?.setupComplete ? 'intro'
    : active ? decline ? 'decline' : 'panel' : bulk ? 'bulk' : joining ? 'joining' : data.refunds.length ? 'refunded' : 'fans'
  const refund = notice?.refund

  return (
    <Dashboard variant={variant} notifications={<NotificationHost alertScope={alertScope} calls={upcoming} now={now} enter={enter} lobbyId={lobby?.params.id} />}>
      {confirming && future.some(call => !single || call.id === single.id) && <CancelCalls call={single} count={future.length} busy={busy} close={() => setConfirming(undefined)} confirm={cancel} />}
      {home ? <Overview key={location.key} now={now} />
        : !data ? <p role="status">Loading bookings…</p>
        : lobby ? <Lobby call={upcoming.find(call => call.id === lobby.params.id)} now={now} enter={enter} />
        : pricing ? <Pricing />
        : placeholder ? <><PageHeader title={placeholder} /><ComingSoon /></>
        : availability ? <Availability error={saveError} savedSchedule={data.savedSchedule} saved={!!notice?.availability} save={save} busy={busy} />
        : !data.setupComplete ? <FirstVisit />
        : <Calls data={{ ...data, upcoming }} now={now} enter={enter} bulk={bulk} cancel={call => setConfirming(call ?? 'all')} active={active} decline={decline} busy={busy} accept={respond} />}
      {active && <RequestOverlay key={location.pathname} request={active} decline={decline} busy={busy}
        close={() => navigate(location.state?.returnTo || '/bookings', { replace: true })}
        openDecline={() => navigate(location.pathname + '/decline', { replace: true, state: { returnTo: location.pathname } })}
        respond={respond} />}
      {notice && !active && availability === !!notice.availability && <Toast success={notice.availability} onDismiss={dismiss} busy={busy}
        onUndo={refund ? () => run(() => service.undo(refund), dismiss) : undefined}>{notice.text}</Toast>}
    </Dashboard>
  )
}
