import { dateOf, day, firstSlot, midnight, minute, timeOf } from './clock'
import type { Call, FanRequest } from './bookings'
import type { Schedule } from './schedule'

const hour = 60 * minute
type Fan = [id: string, name: string, mode: Call['mode'], minutes: number, amount: number]
type RequestSeed = [fan: Fan, handle: string, months: number, previous: number, age: number, message: string]
const fans: RequestSeed[] = [
  [['priya','Priya Sharma','Video',30,1500], 'priya.wellness', 2, 0, 26, 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.'],
  [['rohan','Rohan Mehta','Voice',15,800], 'rohan.lifts', 9, 2, 8, 'Quick fitness Q&A, following up on your last reel.'],
  [['isha','Isha Patel','Video',45,2500], 'isha.runs', 5, 1, 5, 'Could we plan my first half marathon around my work schedule?'],
  [['arjun','Arjun Nair','Voice',30,1200], 'arjun.fit', 3, 0, 44, 'How do I stay consistent with strength training while travelling?'],
  [['neha','Neha Joshi','Video',15,900], 'neha.moves', 14, 3, 12, 'Can we review my squat technique and the progress since our last session?'],
  [['tara','Tara Kapoor','Video',30,1500], 'tara.yoga', 1, 0, 30, 'I’d like to build a short yoga practice for my lunch break.'],
]

function call([id,name,mode,minutes,amount]: Fan, start: number): Call {
  const from = timeOf(start)
  const to = timeOf(start + minutes * minute)
  const time = (from.endsWith(to.slice(-2)) ? from.slice(0,-3) : from) + ' – ' + to
  return { id, name, mode, minutes, amount, slot: new Date(start).toISOString(), time }
}

export function generate(now: number, schedule: Schedule, fixed: boolean, actions: Record<string, { state: string; offset?: number }>) {
  const today = midnight(now)
  const at = (days: number, hours: number) => today + days * day + hours * hour
  const upcoming = [
    call(['kabir','Kabir Singh','Video',30,1500], fixed ? at(0,16) : firstSlot(now)),
    call(['ananya','Ananya Rao','Voice',15,800], at(2,18)),
    call(['meera','Meera Iyer','Video',30,1500], at(5,12)),
    call(['dev','Dev Khanna','Voice',30,1200], at(7,15)),
    call(['kavya','Kavya Desai','Video',45,2500], at(8,11)),
    call(['aman','Aman Gupta','Video',30,1500], at(10,16)),
  ]
  const past = [
    call(['sana','Sana Khan','Video',30,1500], at(-1,12)),
    call(['vikram','Vikram Jain','Voice',15,800], at(-3,11)),
    call(['diya','Diya Verma','Video',45,2500], at(-6,15)),
    call(['nikhil','Nikhil Roy','Voice',30,1200], at(-9,16)),
  ]

  // Allocate whole intervals, reserving the first one for two competing fans.
  const windows: { start: number; end: number }[] = []
  for (let i = 1; i <= 10; i++) {
    const key = dateOf(at(i,0))
    const weekday = (new Date(key).getUTCDay() + 6) % 7
    const rule = schedule.weeklyHours[weekday]
    if (!rule.enabled || schedule.blocks.some(b => b.start <= key && key <= b.end)) continue
    const parse = (time: string) => Date.parse(key + 'T' + time + '+05:30')
    for (const range of rule.hours) {
      for (let start = parse(range.start); start < parse(range.end); start += 15 * minute)
        windows.push({ start, end: parse(range.end) })
    }
  }
  const reserved = [...upcoming]
  for (const [fan] of fans) {
    const offset = actions[fan[0]]?.offset
    if (offset !== undefined) reserved.push(call(fan, today + offset))
  }
  const pending: FanRequest[] = []
  const base = new Date(dateOf(now))
  for (const [index,[fan,handle,months,previous,age,message]] of fans.entries()) {
    const target = [at(3,16),at(5,11),at(1,11),at(7,14),at(10,12)][index]
    const pair = index === fans.length - 1
    const slot = pair ? pending.find(item => item.id === 'priya')?.slot : undefined
    const offset = actions[fan[0]]?.offset
    const start = offset !== undefined ? today + offset : pair ? slot && Date.parse(slot) : windows
      .filter(w => w.start > now + 2 * hour && w.start + fan[3] * minute <= w.end &&
        reserved.every(c => (index === 0 && c.id === 'tara') || w.start >= Date.parse(c.slot) + c.minutes * minute || w.start + fan[3] * minute <= Date.parse(c.slot)))
      .sort((a,b) => Math.abs(a.start-target) - Math.abs(b.start-target))[0]?.start
    if (!start) continue
    const booking = call(fan, start)
    reserved.push(booking)
    const requestedAt = now - age * hour
    const since = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth()-months, 1))
    pending.push({ ...booking, handle: '@' + handle, message, competing: 0, payment: 'held',
      since: since.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      history: previous ? 'Booked ' + previous + (previous === 1 ? ' call' : ' calls') + ' before' : 'First-time booking',
      requestedAt, deadline: Math.min(requestedAt + 48 * hour, start - 2 * hour) })
  }
  return { pending, upcoming, past }
}
