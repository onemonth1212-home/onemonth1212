export const korea = (d = new Date()) => new Date(d.getTime() + 9 * 3600000).toISOString()
export const today = () => korea().slice(0, 10)
export const monthOf = (offset = 0, now = today()) => {
  const d = new Date(now)
  d.setUTCMonth(d.getUTCMonth() + offset, 1)
  return d.toISOString().slice(0, 7)
}
export const daysFor = (month) => {
  const d = new Date(month + '-01')
  return Array.from(
    { length: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate() },
    (_, i) => month + '-' + String(i + 1).padStart(2, '0'),
  )
}
export const byTime = (a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))

export function shiftDate(day, amount) {
  const d = new Date(day + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + amount)
  return d.toISOString().slice(0, 10)
}
export function localSchedule(events, tours, month) {
  const days = daysFor(month)
  const items = events.map((e) => ({ ...e, endDate: e.endDate || e.date }))
  for (const t of tours) {
    if (t.startDate && t.calendar !== false)
      items.push({
        date: t.startDate,
        endDate: t.endDate || t.startDate,
        id: t.id,
        tourId: t.id,
        title: t.title + ' · ' + t.status,
        type: '투어 일정',
      })
  }
  return items
    .flatMap((e) =>
      days
        .filter((d) => e.date <= d && d <= e.endDate)
        .map((date) => ({ ...e, startDate: e.date, date })),
    )
    .sort(byTime)
}
export function expandWeekly(entry, count) {
  return Array.from({ length: count }, (_, i) =>
    i
      ? {
          ...entry,
          id: crypto.randomUUID(),
          date: shiftDate(entry.date, i * 7),
          endDate: entry.endDate ? shiftDate(entry.endDate, i * 7) : '',
        }
      : entry,
  )
}

// Calendar feeds and localSchedule both expand dates. Merge by occurrence, never by label.
export function scheduleRanges(events) {
  const seen = new Set()
  return events.filter((e) => {
    if (!e.id || !e.startDate) return true
    const key = JSON.stringify([!!e.tourId, e.type, e.id, e.startDate])
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function calendarWeeks(month, events) {
  const days = daysFor(month)
  const offset = new Date(days[0]).getUTCDay()
  const weeks = Array.from({ length: Math.ceil((offset + days.length) / 7) }, (_, week) => ({
    days: Array.from({ length: 7 }, (_, day) => days[week * 7 + day - offset] || ''),
    bars: [],
    lanes: 0,
  }))
  for (const event of scheduleRanges(events)) {
    const start = event.startDate || event.date
    const end = event.endDate || event.date
    if (!start || start > days.at(-1) || end < days[0]) continue
    const first = offset + days.indexOf(start < days[0] ? days[0] : start)
    const last = offset + days.indexOf(end > days.at(-1) ? days.at(-1) : end)
    if (first < offset || last < first) continue
    for (let n = first; n <= last;) {
      const stop = Math.min(n + 6 - (n % 7), last)
      weeks[Math.floor(n / 7)].bars.push({
        event,
        column: n % 7,
        span: stop - n + 1,
        before: start < days[n - offset],
        after: end > days[stop - offset],
      })
      n = stop + 1
    }
  }
  for (const week of weeks) {
    // Give long trips priority over single sessions and keep intersecting ranges apart.
    week.bars.sort(
      (a, b) =>
        Number(b.before) - Number(a.before) ||
        b.span - a.span ||
        a.column - b.column ||
        byTime(a.event, b.event),
    )
    const lanes = []
    for (const bar of week.bars) {
      const mask = ((1 << bar.span) - 1) << bar.column
      let lane = 0
      while (lanes[lane] & mask) lane++
      lanes[lane] = (lanes[lane] || 0) | mask
      bar.lane = lane
    }
    week.lanes = lanes.length
  }
  return weeks
}
export function rangeText(e) {
  const first = e.startDate || e.date
  const show = (d) => d.slice(5).replace('-', '.')
  const label = (d) => show(d) + ' (' + '일월화수목금토'[new Date(d).getUTCDay()] + ')'
  return e.endDate && e.endDate > first ? label(first) + ' – ' + label(e.endDate) : label(first)
}
