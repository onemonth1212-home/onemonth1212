import { XMLParser } from 'fast-xml-parser'
export default async function handler(req, res) {
  try {
    const r = await fetch(
      'https://www.youtube.com/feeds/videos.xml?channel_id=UCfA0cB1CkTHIdUNqV2YpHAw',
      { signal: AbortSignal.timeout(5000) },
    )
    const { feed } = new XMLParser().parse(await r.text())
    const list = feed.entry.slice(0, 3).map((e) => [e['yt:videoId'], e.title])
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=300')
    res.json(list)
  } catch {
    res.status(502).json([])
  }
}
