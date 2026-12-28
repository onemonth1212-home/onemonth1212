import React, { useState } from 'react'
import { useCalendarFeed } from './Schedule'
import { Dialog } from './ui'
import { ChevronLeft, ChevronRight, Plus, Pencil } from 'lucide-react'
import { monthOf, today, localSchedule, rangeText } from './dates'
import MonthGrid from './MonthGrid'
import { calendarTypes } from './data'

export default function CalendarEditor({ data, edit, add, openTour, day, pick }) {
  const month = day.slice(0, 7)
  const [remote, setRemote] = useState(null)
  const feed = useCalendarFeed(month, data.settings)
  const change = (e) =>
    e.external
      ? setRemote(e)
      : e.tourId
        ? openTour(e.tourId)
        : edit(data.events.find((x) => x.id === e.id))
  const scheduled = [...localSchedule(data.events, data.tours, month), ...(feed.events || [])]
  const selected = scheduled.filter((e) => e.date === day)
  const choose = pick
  const go = (n) => choose(monthOf(n, month + '-01') + '-01')
  return (
    <>
      <div className="admin-month">
        {remote && (
          <Dialog label="Google 일정" close={() => setRemote(null)}>
            <h3>{remote.title}</h3>
            <p>
              {rangeText(remote)} {remote.time}
            </p>
            <p>Google 캘린더에서 연동된 일정입니다.</p>
            <a
              target="_blank"
              rel="noreferrer"
              href="https://calendar.google.com/calendar/"
              className="textlink"
            >
              Google 캘린더 열기 ↗
            </a>
          </Dialog>
        )}
        {feed.error && <p role="alert">일부 Google 캘린더를 불러오지 못했습니다.</p>}
        <div className="flex">
          <div className="month-nav">
            <button aria-label="이전 달" onClick={() => go(-1)}>
              <ChevronLeft />
            </button>
            <h3>
              {month.slice(0, 4)}년 {+month.slice(-2)}월
            </h3>
            <button aria-label="다음 달" onClick={() => go(1)}>
              <ChevronRight />
            </button>
          </div>
          <button className="tool" onClick={() => choose(today())}>
            오늘
          </button>
        </div>
        <p className="month-hint">날짜를 누르면 추가하고, 막대를 누르면 수정합니다.</p>
        <MonthGrid
          month={month}
          events={scheduled}
          selected={day}
          choose={(date) => {
            pick(date)
            add(date)
          }}
          edit={change}
        />
        <div className="legend">
          {calendarTypes.map((t, i) => (
            <span key={t}>
              <i className={'type' + i} />
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="day-info">
        <div className="flex">
          <h3>
            {+day.slice(5, 7)}월 {+day.slice(-2)}일
          </h3>
          <button className="tool main-tool" onClick={() => add(day)}>
            <Plus />이 날짜에 추가
          </button>
        </div>
        {!selected.length && <p>등록한 일정이 없습니다.</p>}
        {selected.map((e) => (
          <button key={e.id} className="adminrow" onClick={() => change(e)}>
            <span className={'event type' + calendarTypes.indexOf(e.type)}>{e.type}</span>
            <b>{e.title}</b>
            <span>
              {e.endDate > e.startDate && rangeText(e) + ' · '}
              {e.time || '종일'}
            </span>
            {e.external ? <small>Google</small> : <Pencil size={16} />}
          </button>
        ))}
      </div>
      <small>
        여기에 등록한 일정은 캘린더에 공개되며, 이번 달 가까운 일정 5개는 홈에도 표시됩니다. 연동된
        일정은 Google 캘린더에서 수정하세요.
      </small>
    </>
  )
}
