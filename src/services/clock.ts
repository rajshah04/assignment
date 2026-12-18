import { useEffect, useState } from 'react'
import type { Call } from './bookings'

export const minute = 60000
const day = 1440 * minute
export const joinLead = 10
export const reminderLead = 10
const zone = 'Asia/Kolkata'
const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short' })
const month = new Intl.DateTimeFormat('en-US', { timeZone: zone, month: 'short' })
const clock = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })

export function firstSlot(now: number) {
  const today = Date.parse(dateKey.format(now) + 'T16:00:00+05:30')
  return now < today + 30 * minute ? today : today + day
}

export function slotAt(anchor: number, days: number, hour: number) {
  return new Date(anchor + days * day + (hour - 16) * 60 * minute).toISOString()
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
const validTime = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/
type DemoClock = { time: string; startedAt: number; revision: number }

function readClock(): DemoClock | null {
  try {
    const clock = JSON.parse(sessionStorage.getItem(clockKey) ?? 'null')
    return clock && validTime.test(clock.time) && Number.isFinite(clock.startedAt) &&
      Number.isInteger(clock.revision) ? clock : null
  } catch {
    return null
  }
}

// A missing query keeps the running clock within this tab. A new tab starts on real time.
export function useClock(input: string | null, anchor?: number) {
  const [tick, setTick] = useState(Date.now)
  const [demo, setDemo] = useState(readClock)
  if (input === 'real' && demo) setDemo(null)
  if (input && validTime.test(input) && demo?.time !== input) {
    setDemo({ time: input, startedAt: tick, revision: (demo?.revision ?? 0) + 1 })
  }
  useEffect(() => {
    if (demo) sessionStorage.setItem(clockKey, JSON.stringify(demo))
    else sessionStorage.removeItem(clockKey)
  }, [demo])
  useEffect(() => {
    const timer = setInterval(() => setTick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const delta = anchor && demo
    ? Date.parse(dateKey.format(anchor) + 'T' + demo.time + '+05:30') - demo.startedAt
    : 0
  return {
    now: tick + delta,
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

