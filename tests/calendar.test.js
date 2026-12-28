import test from 'node:test'
import assert from 'node:assert/strict'
import { daysFor, monthOf, byTime, localSchedule, calendarWeeks, scheduleRanges } from '../src/dates.js'
import { entries, validateEntry, prepareEntry, formDataFor, editedSite } from '../src/management.js'
import { siteData, youtubeId, communityText } from '../src/content.js'
import { eventsInMonth } from '../lib/calendar.js'
const calendar = (detail) =>
  'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:abcd\r\nSUMMARY:수업 가능\r\nDESCRIPTION:do not show this\r\n' +
  detail.split('\n').join('\r\n') +
  '\r\nEND:VEVENT\r\nEND:VCALENDAR'
const read = (text) => eventsInMonth(calendar(text), '2027-01', '수업 가능')
test('month, leap year and year boundaries', () => {
  assert.equal(monthOf(1, '2026-12-31'), '2027-01')
  assert.equal(daysFor('2028-02').length, 29)
  const list = [
    { date: '2027-01-04', time: '10:00' },
    { date: '2027-01-04', time: '09:00' },
  ]
  assert.equal(list.sort(byTime)[0].time, '09:00')
})
test('KST events include recurrence but exclude exceptions, private events and notes', () => {
  const timed = 'DTSTART:20270102T050000Z\nDTEND:20270102T080000Z'
  const events = read(timed + '\nRRULE:FREQ=WEEKLY;COUNT=3\nEXDATE:20270109T050000Z')
  assert.deepEqual(
    events.map((e) => e.date),
    ['2027-01-02', '2027-01-16'],
  )
  assert.equal(events[0].time, '14:00–17:00')
  assert.equal(events[0].title, '수업 가능')
  assert(!JSON.stringify(events).includes('do not show'))
  assert.equal(read(timed + '\nCLASS:PRIVATE').length, 0)
  assert.equal(read(timed + '\nSTATUS:CANCELLED').length, 0)
})
test('multi-day all-day events end on the last included day', () => {
  const entries = read('DTSTART;VALUE=DATE:20261231\nDTEND;VALUE=DATE:20270103')
  assert.deepEqual(
    entries.map((e) => e.date),
    ['2027-01-01', '2027-01-02'],
  )
  assert.equal(entries[0].time, '')
})
test('weekly sessions and trips cross the year boundary without duplicating the last day', () => {
  const series = entries('events', {
    id: 'first',
    date: '2026-12-25',
    endDate: '2026-12-26',
    repeat: 3,
    from: '14:00',
    until: '17:00',
    type: '수업 가능',
  })
  assert.equal(series.length, 3)
  assert.equal(new Set(series.map((x) => x.id)).size, 3)
  const trip = entries('tours', {
    id: 'sea',
    startDate: '2026-12-30',
    endDate: '2027-01-02',
    title: '바다',
    status: '모집 중',
    cost: '350000',
  })[0]
  assert.equal(trip.cost, '350,000원')
  assert.equal(trip.date, '2026.12.30 – 2027.01.02')
  const dates = localSchedule(series, [trip], '2027-01')
  assert.equal(dates.length, 6)
  assert.equal(dates.filter((x) => x.tourId === 'sea').length, 2)
  assert.equal(localSchedule([], [{ ...trip, calendar: false }], '2027-01').length, 0)
  assert.equal(prepareEntry('events', series[1]).until, '17:00')
})
test('editor rejects invalid ranges, capacity overflow and missing images', () => {
  assert.ok(validateEntry('events', { from: '11:00', until: '10:00' }))
  assert.ok(validateEntry('tours', { image: 'boat', capacity: '8', booked: '9' }))
  assert.ok(validateEntry('photos', { batch: [] }, true))
  assert.equal(entries('photos', { batch: ['boat', 'cove'], group: '바다' }, true).length, 2)
})
test('initial photo refresh preserves uploaded photos and user edits, including subsequent deletions', () => {
  const data = siteData({
    tours: [{ id: 'green', image: 'https://example.com/user.jpg' }],
    events: [{ date: '2026-12-25' }],
    settings: { phone: 'custom' },
  })
  assert.equal(data.tours[0].image, 'https://example.com/user.jpg')
  assert.equal(data.settings.phone, 'custom')
  assert.equal(data.events.length, 1)
  assert.deepEqual(siteData({ ...data, photos: [] }).photos, [])
})

test('same date ranges are contiguous, span Sunday and preserve separate occurrences', () => {
  const events = [
    { title: 'A', id: 'one', date: '2027-01-01', endDate: '2027-01-05' },
    { title: 'A', id: 'two', date: '2027-01-02', endDate: '2027-01-03' },
    { title: 'A', id: 'three', date: '2027-01-06' },
    { title: 'A', id: 'four', date: '2027-01-07' },
  ]
  const dates = localSchedule(events, [], '2027-01')
  assert.equal(scheduleRanges(dates).length, 4)
  const weeks = calendarWeeks('2027-01', dates)
  assert.equal(weeks[0].lanes, 2)
  assert.equal(weeks[1].lanes, 2)
  assert.deepEqual(
    weeks
      .flatMap((w) => w.bars)
      .filter((b) => b.event.id === 'one')
      .map((b) => [b.column, b.span, b.before, b.after]),
    [
      [5, 2, false, true],
      [0, 3, true, false],
    ],
  )
  assert.equal(weeks[1].bars.length, 4)
})
test('tour spans month boundaries, Google events preserve duration with no UID in output', () => {
  const dec = localSchedule(
    [],
    [{ id: 'tour', title: 'Tour', startDate: '2026-12-29', endDate: '2027-01-04' }],
    '2027-01',
  )
  const weeks = calendarWeeks('2027-01', dec)
  assert.equal(weeks[0].bars[0].before, true)
  assert.equal(weeks[0].bars[0].span, 2)
  assert.equal(weeks[1].bars[0].span, 2)
  const feed = read('DTSTART;VALUE=DATE:20270101\nDTEND;VALUE=DATE:20270105')
  assert.equal(scheduleRanges(feed).length, 1)
  assert.equal(calendarWeeks('2027-01', feed)[0].bars[0].after, true)
  assert.ok(!JSON.stringify(feed).includes('abcd'))
})
test('community links to existing banner and membership data, preserves edits and validates links', () => {
  const data = siteData({
    settings: { membership: '기존 가입 안내', store: 'https://example.org' },
    covers: { community: 'hero' },
  })
  const source = formDataFor('community', data)
  assert.equal(source.image, 'hero')
  assert.equal(source.membership, '기존 가입 안내')
  const next = editedSite(data, 'community', null, [
    { ...source, membership: '새 안내', image: 'crew', benefits: [], showFaq: false },
  ])
  assert.equal(next.settings.membership, '새 안내')
  assert.equal(next.settings.store, 'https://example.org')
  assert.equal(next.covers.community, 'crew')
  assert.deepEqual(siteData(next).community.benefits, [])
  assert.equal(siteData(next).community.showFaq, false)
  assert.equal(communityText('회원 {회원}명', { members: 44 }), '회원 44명')
  assert.equal(youtubeId('https://www.youtube.com/shorts/tcLUvNjjYyM'), 'tcLUvNjjYyM')
  assert.ok(validateEntry('videos', { url: 'https://example.com/watch?v=tcLUvNjjYyM' }))
  assert.ok(validateEntry('posts', { url: 'javascript:alert(1)', image: 'hero' }))
})
test('training cover stays a photo when saved independently from the training count', () => {
  const data = siteData({ covers: { courses: 'hero' } })
  assert.equal(data.covers.training, 'glide')
  const covers = entries('covers', { ...data.covers, training: 'https://example.org/portrait.jpg' })
  assert.equal(covers[0].training, 'https://example.org/portrait.jpg')
  assert.equal(entries('home', { training: '10' })[0].training, 10)
})
