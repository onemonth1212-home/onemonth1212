import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { calendarTypes, safeLink } from './data'
import { calendarWeeks, rangeText, today } from './dates'
import { useSite } from './ui'
import './month.css'

export function CalendarEvent({ event, bar, edit }) {
  const { settings } = useSite()
  const type = calendarTypes.indexOf(event.type)
  const label = [rangeText(event), event.type, event.time, event.title].filter(Boolean).join(' · ')
  const props = {
    className:
      'event type' +
      type +
      (bar ? ' range-bar' : '') +
      (bar?.span === 1 ? ' one-column' : '') +
      (bar?.before ? ' from-prev' : '') +
      (bar?.after ? ' to-next' : ''),
    'aria-label': label,
    title: label,
    'data-entry': event.id,
    style: bar
      ? { gridColumn: bar.column + 1 + ' / span ' + bar.span, gridRow: bar.lane + 2 }
      : undefined,
  }
  const inner = bar ? (
    <>
      {bar.before && <ChevronLeft aria-hidden="true" />}
      <span>
        {edit && event.external && 'G · '}
        {event.title}
        {event.time && <small>{event.time}</small>}
      </span>
      {bar.after && <ChevronRight aria-hidden="true" />}
    </>
  ) : (
    <>
      {event.time && <b>{event.time} </b>}
      {event.title}
    </>
  )
  if (edit)
    return (
      <button type="button" {...props} onClick={() => edit(event)}>
        {inner}
      </button>
    )
  if (event.tourId)
    return (
      <Link {...props} to={'/tours/' + event.tourId}>
        {inner}
      </Link>
    )
  if (type === 3) return <span {...props}>{inner}</span>
  if (type === 1 && safeLink(settings.kakao))
    return (
      <a {...props} href={settings.kakao} rel="noreferrer" target="_blank">
        {inner}
      </a>
    )
  return (
    <Link
      {...props}
      to={
        '/contact?date=' +
        event.date +
        '&interest=' +
        encodeURIComponent(event.title.slice(0, 95)) +
        '#form'
      }
    >
      {inner}
    </Link>
  )
}

export default function MonthGrid({ month, events, selected, choose, edit }) {
  const now = today()
  return (
    <div className={'month-grid ' + (edit ? 'editable-month' : 'public-month')}>
      <div className="week-labels">
        {Array.from('일월화수목금토').map((day) => (
          <b key={day}>{day}</b>
        ))}
      </div>
      {calendarWeeks(month, events).map((week, i) => (
        <div className="week" key={i} style={{ '--lanes': Math.max(week.lanes, 1) }}>
          {week.days.map((day, column) => {
            const Cell = day && choose ? 'button' : 'div'
            return (
              <Cell
                key={column}
                className={'day-cell' + (!day ? ' outside' : day === now ? ' current-day' : '')}
                style={{ gridColumn: column + 1, gridRow: '1 / -1' }}
                {...(day && choose
                  ? {
                      type: 'button',
                      onClick: () => choose(day),
                      'aria-label': day + ' 일정 추가',
                      'aria-pressed': selected === day,
                    }
                  : {})}
              >
                {day && <span>{+day.slice(-2)}</span>}
              </Cell>
            )
          })}
          {week.bars.map((bar, n) => (
            <CalendarEvent key={n} event={bar.event} bar={bar} edit={edit} />
          ))}
        </div>
      ))}
    </div>
  )
}
