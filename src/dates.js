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
    .flatMap((e) => days.filter((d) => e.date <= d && d <= e.endDate).map((date) => ({ ...e, date })))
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
