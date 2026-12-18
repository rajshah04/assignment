import { timing } from './clock'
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

export const weeklyHours = [
  ['Monday', '10:00 AM – 1:00 PM', '3:00 – 6:00 PM'],
  ['Tuesday', '10:00 AM – 1:00 PM', '2:00 – 6:00 PM'],
  ['Wednesday', '10:00 AM – 6:00 PM'],
  ['Thursday', '11:00 AM – 1:00 PM', '2:00 – 6:00 PM'],
  ['Friday', '10:00 AM – 4:00 PM'],
  ['Saturday', '11:00 AM – 2:00 PM'],
  ['Sunday', '10:00 AM – 1:00 PM'],
]

export type Call = {
  joined?: boolean
  id: string
  name: string
  slot: string
  day: string
  date: number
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
  setupComplete: boolean
  enabled: boolean[]
  pending: FanRequest[]
  upcoming: Call[]
  refunds: Refund[]
}

function seed(): Bookings {
  return {
    setupComplete: false,
    enabled: weeklyHours.map(([day]) => day !== 'Sunday'),
    pending: [
      { id: 'priya', name: 'Priya Sharma', handle: '@priya.wellness', history: 'First-time booking',
        since: 'Aug 2026', mode: 'Video', minutes: 30, amount: 1500, day: 'Thu', date: 8,
        time: '4:00 – 4:30 PM', slot: '2026-10-08T16:00+05:30', deadline: 22, competing: 1,
        message: 'Excited to chat about my wellness routine — first time booking!',
        extra: 'I’d love tips on building a morning habit.', payment: 'held' },
      { id: 'rohan', name: 'Rohan Mehta', handle: '@rohan.lifts', history: 'Booked 2 calls before',
        since: 'Jul 2026', mode: 'Voice', minutes: 15, amount: 800, day: 'Fri', date: 9,
        time: '11:00 – 11:15 AM', slot: '2026-10-09T11:00+05:30', deadline: 40, competing: 0,
        message: 'Quick fitness Q&A, following up on your last reel.', extra: '', payment: 'held' },
    ],
    upcoming: [
      { id: 'kabir', name: 'Kabir Singh', day: 'Today', date: 5, time: '4:00 – 4:30 PM',
        mode: 'Video', minutes: 30, amount: 1500, slot: '2026-10-05T16:00+05:30' },
      { id: 'ananya', name: 'Ananya Rao', day: 'Wed', date: 7, time: '6:00 – 6:15 PM',
        mode: 'Voice', minutes: 15, amount: 800, slot: '2026-10-07T18:00+05:30' },
      { id: 'meera', name: 'Meera Iyer', day: 'Sat', date: 10, time: '12:00 – 12:30 PM',
        mode: 'Video', minutes: 30, amount: 1500, slot: '2026-10-10T12:00+05:30' },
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
  function read(): Bookings {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : seed()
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
    save: (enabled: boolean[]) => update(data => {
      data.enabled = enabled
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
      data.upcoming = data.upcoming.filter(call => !ids.includes(call.id) || Date.parse(call.slot) <= at)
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
