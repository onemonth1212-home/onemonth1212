import test from 'node:test'
import assert from 'node:assert/strict'
import { daysFor, monthOf, byTime } from '../src/dates.js'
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
