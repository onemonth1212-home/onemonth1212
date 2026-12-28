import React from 'react'
import { ChevronLeft, ChevronRight, Plus, Pencil } from 'lucide-react'
import { monthOf, daysFor, today, localSchedule } from './dates'
import { calendarTypes } from './data'

export default function CalendarEditor({ data, edit, add, openTour, day, pick }) {
  const month = day.slice(0, 7)
  const days = daysFor(month)
  const scheduled = localSchedule(data.events, data.tours, month)
  const selected = scheduled.filter((e) => e.date === day)
  const choose = pick
  const go = (n) => choose(monthOf(n, month + '-01') + '-01')
  return (
    <>
      <div className="admin-month">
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
        <div className="picker-grid">
          {Array.from('일월화수목금토').map((d) => (
            <b key={d}>{d}</b>
          ))}
          {days.map((d, i) => {
            const types = [...new Set(scheduled.filter((e) => e.date === d).map((e) => e.type))]
            return (
              <button
                key={d}
                aria-pressed={d === day}
                aria-label={d}
                className={d === today() ? 'now' : ''}
                onClick={() => pick(d)}
                style={i === 0 ? { gridColumnStart: new Date(d).getUTCDay() + 1 } : undefined}
              >
                <span>{+d.slice(-2)}</span>
                <div>
                  {types.map((t) => (
                    <i key={t} className={'type' + calendarTypes.indexOf(t)} />
                  ))}
                </div>
              </button>
            )
          })}
        </div>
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
          <button
            key={e.id}
            className="adminrow"
            onClick={() =>
              e.tourId ? openTour(e.tourId) : edit(data.events.find((x) => x.id === e.id))
            }
          >
            <span className={'event type' + calendarTypes.indexOf(e.type)}>{e.type}</span>
            <b>{e.title}</b>
            <span>{e.time || '종일'}</span>
            <Pencil size={16} />
          </button>
        ))}
      </div>
      <small>
        여기에는 사이트에서 등록한 일정과 투어가 표시됩니다. 연동된 Google 일정은 Google 캘린더에서
        수정하세요.
      </small>
    </>
  )
}
