import { eventsInMonth } from '../lib/calendar.js'
import { calendarTypes } from '../src/data.js'
export default async function handler(req, res) {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID
  if (!projectId) return res.status(500).json({ error: true })
  const month = new URL(req.url, 'http://localhost').searchParams.get('month')
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ error: true })
  try {
    const r = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/site/public`,
      { signal: AbortSignal.timeout(4500) },
    )
    if (!r.ok && r.status !== 404) throw Error()
    const s = (await r.json()).fields?.settings?.mapValue?.fields || {}
    const feeds = await Promise.allSettled(
      calendarTypes.map(async (type, i) => {
        const id = s['cal' + i]?.stringValue?.trim()
        if (!id) return []
        if (!/^[a-z0-9_.+%#-]+@[a-z0-9.-]+$/i.test(id)) throw Error()
        const url =
          'https://calendar.google.com/calendar/ical/' + encodeURIComponent(id) + '/public/basic.ics'
        const response = await fetch(url, { signal: AbortSignal.timeout(6500), redirect: 'error' })
        if (!response.ok) throw Error()
        const text = await response.text()
        if (!text.includes('BEGIN:VCALENDAR') || text.length > 5000000) throw Error()
        return eventsInMonth(text, month, type)
      }),
    )
    res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=60')
    res.json({
      events: feeds.flatMap((x) => x.value || []),
      error: feeds.some((x) => x.status === 'rejected'),
    })
  } catch {
    res.status(502).json({ error: true })
  }
}
