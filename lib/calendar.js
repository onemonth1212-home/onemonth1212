import ical from 'node-ical'
import { korea, daysFor } from '../src/dates.js'
export function eventsInMonth(text, month, type) {
  const dates = daysFor(month)
  const from = new Date(month + '-01T00:00:00+09:00')
  const to = new Date(dates.at(-1) + 'T23:59:59+09:00')
  const items = []
  let occurrence = 0
  for (const e of Object.values(ical.sync.parseICS(text))) {
    if (e.type !== 'VEVENT' || e.status === 'CANCELLED' || e.class === 'PRIVATE' || !e.start) continue
    for (const x of ical.expandRecurringEvent(e, { from, to, expandOngoing: true })) {
      if (x.event?.status === 'CANCELLED' || x.event?.class === 'PRIVATE') continue
      const start = korea(x.start),
        end = korea(x.end || x.start)
      const last = x.end && x.end > x.start ? korea(new Date(+x.end - 1)) : start
      const id = 'feed-' + type + '-' + ++occurrence
      for (const date of dates) {
        if (date < start.slice(0, 10) || date > last.slice(0, 10)) continue
        const time = x.isFullDay
          ? ''
          : (date === start.slice(0, 10) ? start.slice(11, 16) : '00:00') +
            '–' +
            (date === end.slice(0, 10) ? end.slice(11, 16) : '24:00')
        const title = String(x.summary?.val || x.summary || type).slice(0, 120)
        items.push({
          id,
          type,
          date,
          time,
          title,
          startDate: start.slice(0, 10),
          endDate: last.slice(0, 10),
        })
      }
    }
  }
  return items
}
