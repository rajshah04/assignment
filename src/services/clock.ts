import { useEffect, useMemo, useState } from 'react'
import type { Call } from './bookings'

export const minute = 60000
export const joinLead = 10
export const reminderLead = 10
const date = '2026-10-05T'
const zone = '+05:30'

// Keep the simulated instant ticking across dashboard navigation and reloads.
function offset(input: string | null) {
  const value = input?.replace(' ', '+')
  const instant = value && Date.parse(/^\d\d:\d\d(:\d\d)?$/.test(value) ? date + value + zone : value)
  if (instant) return instant - Date.now()
  return Number(sessionStorage.getItem('callClock')) || Date.parse(date + '13:45' + zone) - Date.now()
}

export function currentTime() {
  return Date.now() + Number(sessionStorage.getItem('callClock'))
}

export function useClock(input: string | null) {
  const delta = useMemo(() => offset(input), [input])
  const [tick, setTick] = useState(Date.now)
  useEffect(() => {
    sessionStorage.setItem('callClock', String(delta))
    const timer = setInterval(() => setTick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [delta])
  return tick + delta
}

export function timing(call: Call, now: number) {
  const start = Date.parse(call.slot)
  const left = (start - now) / minute
  const mins = Math.ceil(left)
  const live = left <= 0 && left > -call.minutes
  const ready = left > 0 && left <= joinLead
  const phase = live ? 'live' : left > 0 && left <= reminderLead ? 'reminder' : null
  const countdown = mins >= 60 ? Math.floor(mins / 60) + 'h ' + mins % 60 + 'm' : mins + ' min'
  const opens = new Date(start - joinLead * minute).toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit',
  })
  return { start, ready, live, phase, mins, countdown, opens, ended: left <= -call.minutes }
}

