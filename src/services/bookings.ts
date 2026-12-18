import { seedSchedule, type Schedule } from './schedule'
import { timing, midnight } from './clock'
import { generate } from './rolling'

export const toastDuration = 10000
export const reasons = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']
export const metrics = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']

// Fixed reporting snapshot from the dashboard reference, separate from the live list.
export const report = {
  total: '1,000', weeklyChange: '+12', earned: 24300, monthlyChange: '+18%',
  brands: ['Zomato', 'Lenskart'],
}

export type Call = {
  joined?: boolean
  id: string
  name: string
  slot: string
  time: string
  mode: 'Video' | 'Voice'
  minutes: number
  amount: number
}

export type FanRequest = Call & {
  handle: string
  since: string
  history: string
  message: string
  requestedAt: number
  competing: number
  deadline: number
  payment: 'held' | 'refunded' | 'paid'
}

export type Decline = { reason: string; message: string; shareLink: boolean }
export type Refund = { request: FanRequest; details: Decline; refundedAt: number }
export type Bookings = {
  past: Call[]
  setupComplete: boolean
  savedSchedule: Schedule
  pending: FanRequest[]
  upcoming: Call[]
  refunds: Refund[]
}

export const price = (amount: number) => '₹' + amount.toLocaleString('en-IN')
export const firstName = (call: Call) => call.name.split(' ')[0]

const wait = () => new Promise<void>(resolve => setTimeout(resolve, 700))

type Action = { state: 'accepted' | 'cancelled'; offset?: number } |
  { state: 'declined'; payment: 'refunded'; details: Decline; refundedAt: number }
type Stored = {
  actions: Record<string, Action>
  savedSchedule?: Schedule
  setupComplete: boolean
  hideExample?: boolean
}

export function bookingService(username: string, now: number, fixed: boolean) {
  const key = 'bookings.' + username
  const defaults = seedSchedule(now)
  const example = defaults.blocks[0]
  const joined = new Set<string>()
  function read(): Stored {
    const raw = localStorage.getItem(key)
    if (!raw) return { actions: {}, setupComplete: false }
    const old = JSON.parse(raw)
    if (old.actions) return old
    // Migrate old snapshots without retaining their generated calendar.
    const { savedSchedule, setupComplete } = old
    const actions: Stored['actions'] = {}
    if (savedSchedule) savedSchedule.blocks = savedSchedule.blocks.filter((b: Schedule['blocks'][number]) =>
      !(b.privateNote === 'Travelling' && b.start === '2026-10-15'))
    for (const entry of old.refunds ?? []) actions[entry.request.id] = {
      state: 'declined', payment: 'refunded', details: entry.details, refundedAt: entry.refundedAt,
    }
    for (const id of ['kabir','ananya','meera'])
      if (!old.upcoming?.some((c: Call) => c.id === id)) actions[id] = { state: 'cancelled' }
    for (const id of ['priya','rohan'])
      if (old.upcoming?.some((c: Call) => c.id === id)) actions[id] = { state: 'accepted' }
    const state = { actions, setupComplete, savedSchedule }
    localStorage.setItem(key, JSON.stringify(state))
    return state
  }

  function materialize(state: Stored): Bookings {
    const { actions, setupComplete } = state
    const savedSchedule = structuredClone(state.savedSchedule ?? defaults)
    if (state.savedSchedule && !state.hideExample && !savedSchedule.blocks.some(b => b.start <= example.end && b.end >= example.start))
      savedSchedule.blocks.unshift(example)
    const { upcoming, past, pending: requests } = generate(now, savedSchedule, fixed, actions)
    const refunds: Refund[] = []
    const pending: FanRequest[] = []
    for (const request of requests) {
      const action = actions[request.id]
      if (!action) pending.push(request)
      else if (action.state === 'accepted') {
        request.payment = 'paid'
        upcoming.push(request)
      } else if (action.state === 'declined') refunds.push({ ...action, request: { ...request, payment: 'refunded' } })
    }
    const calls = upcoming.filter(c => actions[c.id]?.state !== 'cancelled').sort((a,b) => a.slot.localeCompare(b.slot))
    for (const c of calls) c.joined = joined.has(c.id)
    return { setupComplete, savedSchedule, pending, upcoming: calls, past, refunds }
  }

  async function update(change: (data: Bookings, state: Stored) => void) {
    await wait()
    const state = read()
    change(materialize(state), state)
    localStorage.setItem(key, JSON.stringify(state))
    return materialize(state)
  }

  return {
    async load() { await wait(); return materialize(read()) },
    save: (schedule: Schedule) => update((_, state) => {
      const blocks = schedule.blocks.filter(b => b.start !== example.start || b.end !== example.end || b.privateNote !== example.privateNote)
      state.hideExample = blocks.length === schedule.blocks.length
      state.savedSchedule = { ...schedule, blocks }
      state.setupComplete = true
    }),
    respond: (id: string, current: () => number, details?: Decline) => update((data, { actions }) => {
      const request = data.pending.find(item => item.id === id)
      if (!request || request.deadline <= current()) throw new Error('This request is no longer available.')
      function refund(id: string, details: Decline) {
        actions[id] = { state: 'declined', payment: 'refunded', details, refundedAt: Date.now() }
      }
      if (details) return refund(id, details)
      if (data.upcoming.some(call => call.slot === request.slot)) throw new Error('This slot is already booked.')
      actions[id] = { state: 'accepted', offset: Date.parse(request.slot) - midnight(now) }
      for (const other of data.pending) if (other.id !== id && other.slot === request.slot)
        refund(other.id, { reason: 'Slot filled', message: '', shareLink: false })
    }),
    cancelUpcoming: (ids: string[], current: () => number) => update((data, { actions }) => {
      const calls = data.upcoming.filter(c => ids.includes(c.id) && Date.parse(c.slot) > current())
      if (!calls.length) throw new Error('This call is no longer upcoming.')
      for (const c of calls) actions[c.id] = { state: 'cancelled' }
    }),
    join: (id: string, current: () => number) => update(data => {
      const call = data.upcoming.find(item => item.id === id)
      if (!call || !timing(call, current()).live) throw new Error('This call is no longer live.')
      joined.add(id)
    }),
    undo: ({ request, refundedAt }: Refund) => update((data, { actions }) => {
      const action = actions[request.id]
      if (action?.state !== 'declined' || action.refundedAt !== refundedAt) throw new Error('This refund has already been undone.')
      if (data.upcoming.some(call => call.slot === request.slot))
        throw new Error('This slot is no longer free. The request could not be restored.')
      delete actions[request.id]
    }),
  }
}
