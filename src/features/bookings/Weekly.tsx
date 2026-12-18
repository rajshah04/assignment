import { useEffect, useRef, useState } from 'react'
import { times, type Day, type Interval } from '../../services/schedule'
import { Icon } from './Dashboard'

function time(value: string) {
  const hour = Number(value.slice(0, 2))
  return (hour % 12 || 12) + value.slice(2) + (hour >= 12 && hour < 24 ? ' PM' : ' AM')
}

function range({ start, end }: Interval) {
  const a = time(start), b = time(end)
  return (a.endsWith(b.slice(-2)) ? a.slice(0,-3) : a) + ' – ' + b
}

function CopyHours({ days, day, apply, close }: {
  days: Day[]; day: Day; apply: (days: Day[]) => void; close: () => void
}) {
  const [targets, setTargets] = useState<Day[]>([])
  const others = days.filter(item => item !== day)
  const same = others.filter(item => item.enabled && JSON.stringify(item.hours) === JSON.stringify(day.hours))
  const names = new Intl.ListFormat('en-GB').format(same.map(item => item.name.slice(0,3)))
  return <div className="av-copy" role="dialog" aria-label={'Copy ' + day.name + ' hours'}>
    <h3>Copy {day.name}’s hours to</h3>
    <p>{day.hours.map(range).join(', ')}</p>
    {!!same.length && <p className="av-same">{names} already {same.length === 1 ? 'has' : 'have'} these hours — nothing to copy there.</p>}
    {others.map(item => {
      const match = same.includes(item)
      return <label key={item.name}>
        <input type="checkbox" aria-label={item.name} disabled={match} checked={match || targets.includes(item)}
          onChange={e => setTargets(e.target.checked ? [...targets, item] : targets.filter(t => t !== item))} />
        {item.name}<small>{match ? 'Same hours' : !item.enabled && 'Turns it on'}</small>
      </label>
    })}
    <small>Replaces the hours on the days you pick.</small>
    <footer><button className="bk-btn" onClick={close}>Cancel</button>
      <button className="bk-btn dark" disabled={!targets.length} onClick={() => {
        apply(days.map(item => targets.includes(item) ? { ...item, enabled: true, hours: structuredClone(day.hours) } : item))
        close()
      }}>Copy{targets.length === 1 ? ' to ' + targets[0].name : targets.length ? ' to ' + targets.length + ' days' : ''}</button>
    </footer>
  </div>
}

function valid(slot: Interval, others: Interval[]) {
  return slot.start < slot.end && others.every(item => slot.end <= item.start || slot.start >= item.end)
}

function proposed(hours: Interval[]) {
  const last = hours.at(-1)
  const after = last ? times.indexOf(last.end) + 2 : 20
  for (const start of [...times.slice(after), ...times.slice(0,after)]) {
    for (let length = 4; length; length--) {
      const end = times[times.indexOf(start) + length]
      if (end && valid({ start, end }, hours)) return { start, end }
    }
  }
}

function SlotEditor({ day, index, apply, close }: {
  day: Day; index: number; apply: (hours: Interval[]) => void; close: () => void
}) {
  const [slot, setSlot] = useState<Interval>(() => day.hours[index] ?? proposed(day.hours)!)
  const [field, setField] = useState<'start' | 'end' | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const others = day.hours.filter((_, i) => i !== index)
  useEffect(() => {
    if (list.current && field) list.current.scrollTop = (times.indexOf(slot[field]) - 2) * 33
  }, [field, slot])
  return <div className="av-editor">
    {(['start','end'] as const).map(key => <div key={key}>
      {key === 'end' && '–'}
      <button aria-label={key === 'start' ? 'Start time' : 'End time'} aria-expanded={field === key}
        onClick={() => setField(field === key ? null : key)}>{time(slot[key])}<Icon name="down" /></button>
      {field === key && <div className="av-dropdown">
        <div ref={list} role="listbox">{times.map(value => {
          const used = others.some(item => value >= item.start && value <= item.end)
          const disabled = used || (key === 'start' ? value === '24:00' : value <= slot.start)
          return <button key={value} role="option" aria-selected={value === slot[key]} disabled={disabled}
            onClick={() => { setSlot({ ...slot, [key]: value }); setField(null) }}>
            {time(value)}{used ? <small>In use</small> : value === slot[key] && <Icon name="check" />}
          </button>
        })}</div>
        <small>Times already in your hours are greyed out.</small>
      </div>}
    </div>)}
    <button aria-label="Confirm hours" disabled={!valid(slot, others)}
      onClick={() => apply([...others, slot].sort((a,b) => a.start.localeCompare(b.start)))}><Icon name="check" /></button>
    <button aria-label="Cancel hours" onClick={close}>×</button>
    {day.hours[index] && <button onClick={() => apply(others)}>Remove</button>}
  </div>
}

export function Weekly({ days, change, editing, setEditing }: {
  days: Day[]; change: (days: Day[]) => void
  editing?: { row: number; slot?: number }; setEditing: (value?: { row: number; slot?: number }) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!editing) return
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setEditing()
    }
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') setEditing() }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [editing, setEditing])
  return <section className="av-week">
    <h2>Weekly hours</h2>
    <p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
    {days.map((day,row) => {
      const active = editing?.row === row
      const index = active ? editing.slot : undefined
      function update(enabled: boolean, hours = day.hours) {
        change(days.map(item => item === day ? { ...item, enabled, hours } : item))
        setEditing()
      }
      return <div className="av-row" key={day.name} ref={active ? root : null}>
        <label><input type="checkbox" checked={day.enabled} onChange={() => update(!day.enabled)} />{day.name}</label>
        {!day.enabled ? 'Unavailable' : <div className="av-slots">
          {day.hours.map((item,i) => i !== index && <button key={item.start} onClick={() => setEditing({ row, slot: i })}>{range(item)}</button>)}
          {index !== undefined ? <SlotEditor key={index} day={day} index={index} close={() => setEditing()}
            apply={hours => update(!!hours.length, hours.length ? hours : day.hours)} />
            : <button aria-label={'Add hours for ' + day.name} disabled={!proposed(day.hours)} onClick={() => setEditing({ row, slot: day.hours.length })}>+</button>}
        </div>}
        <button aria-label={'Copy ' + day.name} disabled={!day.enabled} aria-expanded={active && index === undefined}
          onClick={() => setEditing(active && index === undefined ? undefined : { row })}>Copy</button>
        {active && index === undefined && <CopyHours days={days} day={day} apply={change} close={() => setEditing()} />}
      </div>
    })}
    <div className="av-info"><Icon name="shield" />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</div>
  </section>
}

