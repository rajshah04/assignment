import { seedSchedule, type Schedule } from './schedule'
import { timing, firstSlot, slotAt } from './clock'
import { readProfile } from './auth'

export const toastDuration = 10000
export const reasons = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']
export const metrics = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']
export const sidebarAccount = { name: 'Karina Dang', email: 'karinadang.design@gmail.com' }
export const bookingLink = 'creator.link/aisha'

// Fixed reporting snapshot from the dashboard reference, separate from the live list.
export const report = {
  total: '1,000', weeklyChange: '+12', pending: '03', breakdown: '2 from fans · 2 from brands',
  upcoming: '05', earned: 24300, monthlyChange: '+18%',
  brands: ['Zomato', 'Lenskart'],
}
export const sample = { fan: 'Priya Sharma', description: 'Video · 30 min · Thu 4:00 PM', amount: 1500, brand: 'Nike' }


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
  extra: string
  competing: number
  deadline: number
  payment: 'held' | 'refunded' | 'paid'
}

export type Decline = { reason: string; message: string; shareLink: boolean }
export type Refund = { request: FanRequest; details: Decline; refundedAt: number }
export type Bookings = {
  anchor: number
  setupComplete: boolean
  savedSchedule: Schedule
  pending: FanRequest[]
  upcoming: Call[]
  refunds: Refund[]
}

function seed(anchor: number): Bookings {
  return {
    anchor,
    setupComplete: false,
    savedSchedule: seedSchedule(),
    pending: [
      { id: 'priya', name: 'Priya Sharma', handle: '@priya.wellness', history: 'First-time booking',
        since: 'Aug 2026', mode: 'Video', minutes: 30, amount: 1500,
        time: '4:00 – 4:30 PM', slot: slotAt(anchor, 3, 16), deadline: 22, competing: 1,
        message: 'Excited to chat about my wellness routine — first time booking!',
        extra: 'I’d love tips on building a morning habit.', payment: 'held' },
      { id: 'rohan', name: 'Rohan Mehta', handle: '@rohan.lifts', history: 'Booked 2 calls before',
        since: 'Jul 2026', mode: 'Voice', minutes: 15, amount: 800,
        time: '11:00 – 11:15 AM', slot: slotAt(anchor, 4, 11), deadline: 40, competing: 0,
        message: 'Quick fitness Q&A, following up on your last reel.', extra: '', payment: 'held' },
    ],
    upcoming: [
      { id: 'kabir', name: 'Kabir Singh', time: '4:00 – 4:30 PM',
        mode: 'Video', minutes: 30, amount: 1500, slot: slotAt(anchor, 0, 16) },
      { id: 'ananya', name: 'Ananya Rao', time: '6:00 – 6:15 PM',
        mode: 'Voice', minutes: 15, amount: 800, slot: slotAt(anchor, 2, 18) },
      { id: 'meera', name: 'Meera Iyer', time: '12:00 – 12:30 PM',
        mode: 'Video', minutes: 30, amount: 1500, slot: slotAt(anchor, 5, 12) },
    ],
    refunds: [],
  }
}

export function creator() {
  const user = readProfile('session')
  return user || { username: 'aanya', firstName: 'Aanya', lastName: 'Kapoor' }
}

export const price = (amount: number) => '₹' + amount.toLocaleString('en-IN')
export const firstName = (call: Call) => call.name.split(' ')[0]

const wait = () => new Promise<void>(resolve => setTimeout(resolve, 700))

export function bookingService(username: string) {
  const key = 'bookings.' + username
  const initial = seed(firstSlot(Date.now()))
  function read(): Bookings {
    const raw = localStorage.getItem(key)
    if (!raw) return structuredClone(initial)
    const data: Bookings & { enabled?: boolean[] } = JSON.parse(raw)
    data.savedSchedule ??= seedSchedule(data.enabled)
    if (!data.anchor) {
      data.anchor = initial.anchor
      const slots = [...initial.upcoming, ...initial.pending]
      for (const call of [...data.upcoming, ...data.pending, ...data.refunds.map(item => item.request)]) {
        const replacement = slots.find(item => item.id === call.id)
        if (replacement) {
          call.slot = replacement.slot
          delete call.joined
        }
      }
      localStorage.setItem(key, JSON.stringify(data))
    }
    delete data.enabled
    return data
  }

  // Read after the simulated network delay so another tab can claim a slot.
  async function update(change: (data: Bookings) => void) {
    await wait()
    const data = read()
    change(data)
    localStorage.setItem(key, JSON.stringify(data))
    return data
  }

  return {
    async load() { await wait(); return read() },
    save: (schedule: Schedule) => update(data => {
      data.savedSchedule = structuredClone(schedule)
      data.setupComplete = true
    }),
    respond: (id: string, details?: Decline) => update(data => {
      const request = data.pending.find(item => item.id === id)
      if (!request) throw new Error('This request has already been handled.')
      if (details) {
        data.refunds.push({ request: { ...request, payment: 'refunded' }, details, refundedAt: Date.now() })
      } else {
        if (data.upcoming.some(call => call.slot === request.slot)) throw new Error('This slot is already booked.')
        const accepted: FanRequest = { ...request, payment: 'paid' }
        data.upcoming.push(accepted)
        data.upcoming.sort((a, b) => a.slot.localeCompare(b.slot))
      }
      data.pending = data.pending.filter(item => item.id !== id)
    }),
    cancelUpcoming: (ids: string[], now: () => number) => update(data => {
      const at = now()
      const remaining = data.upcoming.filter(call => !ids.includes(call.id) || Date.parse(call.slot) <= at)
      if (remaining.length === data.upcoming.length) throw new Error('This call is no longer upcoming.')
      data.upcoming = remaining
    }),
    join: (id: string, now: () => number) => update(data => {
      const call = data.upcoming.find(item => item.id === id)
      if (!call || !timing(call, now()).live) throw new Error('This call is no longer live.')
      call.joined = true
    }),
    undo: (refund: Refund) => update(data => {
      const { request } = refund
      const index = data.refunds.findIndex(entry => entry.request.id === request.id && entry.refundedAt === refund.refundedAt)
      if (index < 0) throw new Error('This refund has already been undone.')
      if (data.upcoming.some(call => call.slot === request.slot)) {
        throw new Error('This slot is no longer free. The request could not be restored.')
      }
      data.refunds.splice(index, 1)
      data.pending.push({ ...request, payment: 'held' })
      data.pending.sort((a, b) => a.deadline - b.deadline)
    }),
  }
}
