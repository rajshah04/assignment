import { dateOf, day as dayMs } from './clock'
export type Interval = { start: string; end: string }
export type Day = { name: string; enabled: boolean; hours: Interval[] }
export type Block = { start: string; end: string; privateNote: string }
export type Schedule = {
  weeklyHours: Day[]
  zone: string
  blocks: Block[]
  rules: typeof recommended
}
export const recommended = { bufferMinutes: 15, noticeHours: 24, advanceDays: 30 }
export const zones = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London', 'America/New_York', 'UTC']
export const times = Array.from({ length: 49 }, (_, i) =>
  String(Math.floor(i / 2)).padStart(2, '0') + (i % 2 ? ':30' : ':00'))

function day(name: string, ...pairs: [number, number][]): Day {
  return { name, enabled: name !== 'Sunday', hours: pairs.map(([a,b]) => ({ start: times[a*2], end: times[b*2] })) }
}

export function seedSchedule(now: number): Schedule {
  const weeklyHours = [
    day('Monday', [10,13], [15,18]), day('Tuesday', [10,13], [14,18]),
    day('Wednesday', [10,18]), day('Thursday', [11,13], [14,18]),
    day('Friday', [10,16]), day('Saturday', [11,14]), day('Sunday', [10,13]),
  ]
  return {
    weeklyHours,
    zone: zones[0], blocks: [{ start: dateOf(now + 12 * dayMs), end: dateOf(now + 14 * dayMs), privateNote: 'Travelling' }],
    rules: { ...recommended },
  }
}

