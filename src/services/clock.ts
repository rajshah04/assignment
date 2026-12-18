import { useEffect, useState } from 'react'
import type { Call } from './bookings'

export const minute = 60000
export const day = 1440 * minute
export const joinLead = 10
export const reminderLead = 10
const zone = 'Asia/Kolkata'
const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short' })
const month = new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short' })
const clock = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })

export const dateOf = (time: number) => dateKey.format(time)
export const midnight = (time: number) => Date.parse(dateOf(time) + 'T00:00:00+05:30')
export const timeOf = (time: number) => clock.format(time)

export function firstSlot(now: number) {
  const next = Math.ceil((now + 135 * minute) / (15 * minute)) * 15 * minute
  return next > midnight(now) + 1410 * minute ? midnight(now) + day + 10 * 60 * minute : next
}

export function calendar(slot: string, now?: number) {
  const start = Date.parse(slot)
  const key = dateKey.format(start)
  const today = now !== undefined && key === dateKey.format(now)
  const date = Number(key.slice(-2))
  const label = weekday.format(start) + ', ' + month.format(start) + ' ' + date
  return { today, date, day: today ? 'Today' : weekday.format(start), label, start: clock.format(start) }
}

const clockKey = 'bookings.demoClock'
const validTime = /^(?:\d{4}-\d{2}-\d{2}T)?([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
function simulated(time: string, start: number) {
  const value = time.includes('T') ? time : dateOf(start) + 'T' + time
  const parsed = Date.parse(value + '+05:30')
  return Number.isFinite(parsed) && dateOf(parsed) === value.slice(0, 10) ? parsed : NaN
}
type DemoClock = { fixed?: boolean; time: string; startedAt: number; revision: number }

function readClock(): DemoClock | null {
  try {
    const clock = JSON.parse(sessionStorage.getItem(clockKey) ?? 'null')
    return clock && validTime.test(clock.time) && Number.isFinite(clock.startedAt) &&
      Number.isFinite(simulated(clock.time, clock.startedAt)) && Number.isInteger(clock.revision) ? clock : null
  } catch {
    return null
  }
}

// A missing query keeps the running clock within this tab. A new tab starts on real time.
export function useClock(input: string | null, fixed: boolean) {
  const [tick, setTick] = useState(Date.now)
  const [demo, setDemo] = useState(readClock)
  if (input === 'real' && demo) setDemo(null)
  if (input && validTime.test(input) && Number.isFinite(simulated(input, tick)) && (demo?.time !== input || !!demo.fixed !== fixed)) {
    setDemo({ fixed, time: input, startedAt: tick, revision: (demo?.revision ?? 0) + 1 })
  }
  useEffect(() => {
    if (demo) sessionStorage.setItem(clockKey, JSON.stringify(demo))
    else sessionStorage.removeItem(clockKey)
  }, [demo])
  useEffect(() => {
    const timer = setInterval(() => setTick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const delta = demo ? simulated(demo.time, demo.startedAt) - demo.startedAt : 0
  const [mountedAt] = useState(Date.now)
  const now = tick + delta
  return {
    now,
    fixedCall: demo?.fixed ?? fixed,
    seedTime: Math.max(midnight(now), demo ? Math.floor((mountedAt + delta) / minute) * minute : mountedAt),
    currentTime: () => Date.now() + delta,
    alertScope: demo ? demo.startedAt + '.' + demo.revision : undefined,
  }
}

function duration(minutes: number) {
  if (minutes < 60) return Math.max(0, minutes) + ' min'
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  const rest = minutes % 60
  return [days && days + 'd', hours && hours + 'h', rest && rest + 'm'].filter(Boolean).join(' ')
}

export function timing(call: Call, now: number) {
  const start = Date.parse(call.slot)
  const left = (start - now) / minute
  const mins = Math.ceil(left)
  const live = left <= 0 && left > -call.minutes
  const ready = left > 0 && left <= joinLead
  const phase = live ? 'live' : left > 0 && left <= reminderLead ? 'reminder' : null
  const countdown = duration(mins)
  const opens = clock.format(start - joinLead * minute)
  return { start, ready, live, phase, mins, countdown, opens, ended: left <= -call.minutes }
}

