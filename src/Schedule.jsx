import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CalendarDays, ArrowRight } from 'lucide-react'
import { Banner, useSite, usePreview, Section, ContactButton } from './ui'
import { calendarTypes, media } from './data'
import { monthOf, today, byTime, korea, localSchedule, rangeText, scheduleRanges } from './dates'
import MonthGrid, { CalendarEvent } from './MonthGrid'
export function useCalendarFeed(month, settings) {
  const [result, update] = useState({})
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
      .then((response) => {
        if (!c.signal.aborted)
          update({ ...response, events: response.events?.map((e) => ({ ...e, external: true })) || [] })
      })
      .catch(() => {
        if (!c.signal.aborted) update({ error: true })
      })
    return () => c.abort()
  }, [month, source])
  return result
}
export function Calendar({ compact = false }) {
  const { events, tours, settings } = useSite(),
    [offset, move] = useState(0),
    [types, filter] = useState(calendarTypes)
  const mediaCalendar = media(useSite().covers.calendar)
  const month = usePreview().month || monthOf(offset),
    result = useCalendarFeed(month, settings)
  let list = [...localSchedule(events, tours, month), ...(result.events || [])]
    .filter((e) => e.date.startsWith(month) && types.includes(e.type))
    .sort(byTime)
  if (compact)
    list = scheduleRanges(
      list.filter(
        (e) =>
          e.date > today() ||
          (e.date === today() && (!e.time || e.time.slice(-5) >= korea().slice(11, 16))),
      ),
    ).slice(0, 5)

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
          <MonthGrid month={month} events={list} />
        </>
      )}
      {result.error && (
        <p role="alert">일부 캘린더 일정을 불러오지 못했습니다. 수업 가능 여부는 문의해 주세요.</p>
      )}
      {list.length ? (
        <div className={compact ? 'agenda' : 'agenda mobile'}>
          {scheduleRanges(list).map((e, i) => (
            <div key={i}>
              <b>{rangeText(e)}</b>
              <span>{e.type}</span>
              <CalendarEvent event={e} />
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
