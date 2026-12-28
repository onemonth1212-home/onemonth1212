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
