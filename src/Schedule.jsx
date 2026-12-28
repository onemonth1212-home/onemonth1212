import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CalendarDays, ArrowRight } from 'lucide-react'
import { Banner, useSite, Section, ContactButton } from './ui'
import { calendarTypes, safeLink, media } from './data'
import { monthOf, daysFor, today, byTime, korea, localSchedule } from './dates'
function Event({ e }) {
  const { settings } = useSite(),
    type = calendarTypes.indexOf(e.type),
    cls = 'event type' + type
  const inner = (
    <>
      <b>{e.time}</b> {e.title}
    </>
  )
  if (e.tourId)
    return (
      <Link className={cls} to={'/tours/' + e.tourId}>
        {inner}
      </Link>
    )
  if (type === 3) return <span className={cls}>{inner}</span>
  if (type === 1 && safeLink(settings.kakao))
    return (
      <a className={cls} href={settings.kakao} rel="noreferrer" target="_blank">
        {inner}
      </a>
    )
  return (
    <Link
      className={cls}
      to={'/contact?date=' + e.date + '&interest=' + encodeURIComponent(e.title.slice(0, 95)) + '#form'}
    >
      {inner}
    </Link>
  )
}
export function Calendar({ compact = false }) {
  const { events, tours, settings } = useSite(),
    [offset, move] = useState(0),
    [types, filter] = useState(calendarTypes)
  const mediaCalendar = media(useSite().covers.calendar)
  const month = monthOf(offset),
    days = daysFor(month),
    [result, update] = useState({})
  const source = calendarTypes.map((_, i) => settings['cal' + i] || '').join('')
  useEffect(() => {
    if (!source) {
      update({ events: [] })
      return
    }
    const c = new AbortController()
    update({ loading: true })
    fetch('/api/calendar?month=' + month, { signal: c.signal })
      .then((r) => r.json())
      .then(update)
      .catch(() => {
        if (!c.signal.aborted) update({ error: true })
      })
    return () => c.abort()
  }, [month, source])
  let list = [...localSchedule(events, tours, month), ...(result.events || [])]
    .filter((e) => e.date.startsWith(month) && types.includes(e.type))
    .sort(byTime)
  if (compact)
    list = list
      .filter(
        (e) =>
          e.date > today() ||
          (e.date === today() && (!e.time || e.time.slice(-5) >= korea().slice(11, 16))),
      )
      .slice(0, 5)
  const dayname = (d) => '일월화수목금토'[new Date(d).getUTCDay()]
  return (
    <>
      {!compact && (
        <>
          <div className="month">
            <button aria-label="이전 달" onClick={() => move(offset - 1)}>
              <ChevronLeft />
            </button>
            <h2>
              {month.slice(0, 4)}년 {+month.slice(5)}월
            </h2>
            <button aria-label="다음 달" onClick={() => move(offset + 1)}>
              <ChevronRight />
            </button>
            <button onClick={() => move(0)}>오늘</button>
          </div>
          <div className="legend">
            {calendarTypes.map((t, i) => (
              <button
                key={t}
                aria-pressed={types.includes(t)}
                onClick={() => filter(types.includes(t) ? types.filter((v) => v !== t) : [...types, t])}
              >
                <i className={'type' + i} />
                {t}
              </button>
            ))}
          </div>
          <div className="calendar">
            {Array.from('일월화수목금토').map((d) => (
              <b key={d}>{d}</b>
            ))}
            {Array.from({ length: new Date(days[0]).getUTCDay() }, (_, i) => (
              <div key={i} />
            ))}
            {days.map((day) => (
              <div key={day} className={day === today() ? 'today' : ''}>
                <strong>{+day.slice(-2)}</strong>
                {list
                  .filter((e) => e.date === day)
                  .map((e, i) => (
                    <Event key={i} e={e} />
                  ))}
              </div>
            ))}
          </div>
        </>
      )}
      {result.error && (
        <p role="alert">일부 캘린더 일정을 불러오지 못했습니다. 수업 가능 여부는 문의해 주세요.</p>
      )}
      {list.length ? (
        <div className={compact ? 'agenda' : 'agenda mobile'}>
          {list.map((e, i) => (
            <div key={i}>
              <b>
                {e.date.slice(5).replace('-', '.')} ({dayname(e.date)})
              </b>
              <span>{e.type}</span>
              <Event e={e} />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <img src={mediaCalendar} alt="" loading="lazy" />
          <CalendarDays />
          <div>
            <h3>
              {result.loading
                ? '일정을 불러오는 중입니다.'
                : !types.length
                  ? '일정 종류를 선택해 주세요.'
                  : '이번 달 공개 일정이 없습니다.'}
            </h3>
            <p>원하시는 날짜를 남겨주시면 수업 가능 여부를 안내해 드립니다.</p>
          </div>
          <Link className="btn outline" to="/contact#form">
            일정 문의 <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </>
  )
}
export default function Schedule() {
  return (
    <>
      <Banner
        label="CALENDAR"
        title="수업과 투어 일정"
        desc="한국 시간 기준입니다. 수업 가능 일정을 누르면 바로 문의할 수 있어요."
      />
      <Section>
        <Calendar />
        <div className="actions">
          <ContactButton />
        </div>
      </Section>
    </>
  )
}
