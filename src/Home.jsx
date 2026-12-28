import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ChevronDown,
  Plus,
  Minus,
  UsersRound,
  Plane,
  Waves,
  CalendarCheck2,
} from 'lucide-react'
import { targetPage, featuredTours } from './content'
import { media, won } from './data'
import { Section, ContactButton, CTA, usePreview, useSite } from './ui'
import { TourGrid, Journal } from './Stories'
import { Calendar } from './Schedule'

function Hero() {
  const [index, set] = useState(0),
    touch = useRef(0)
  const { slides } = useSite()
  const chosen = usePreview().slide
  const active = chosen
    ? Math.max(
        0,
        slides.findIndex((s) => s.id === chosen),
      )
    : Math.min(index, slides.length - 1)
  if (!slides.length) return null
  const { image, tag, title: first, second: last, desc, button: btn, link } = slides[active]
  const url = targetPage(link)
  const slide = (n) => set((i) => (i + n + slides.length) % slides.length)
  return (
    <section
      className="hero"
      data-entry={slides[active].id}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let d = touch.current - e.changedTouches[0].clientX
        if (Math.abs(d) > 65) slide(d > 0 ? 1 : -1)
      }}
    >
      <img
        className={'heroimg slide' + active + (image === 'shoal' ? ' shoal' : '')}
        key={image}
        src={media(image)}
        alt=""
        fetchPriority="high"
      />
      <div className="herowrap">
        <div className="herocopy" key={tag} aria-live="polite">
          <div className="hero-tag">
            <svg
              viewBox="0 0 50 16"
              width="46"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M1 5Q7 0 13 5T25 5T37 5T49 5 M1 11Q7 6 13 11T25 11T37 11T49 11" />
            </svg>
            {tag}
          </div>
          <h1 className={Math.max(first?.length || 0, last?.length || 0) > 10 ? 'long-title' : ''}>
            {first}
            {last && (
              <>
                <br />
                <strong>{last}</strong>
              </>
            )}
          </h1>
          <p>{desc}</p>
          <div className="actions">
            <Link className="btn white" to={url}>
              {btn}
              <ArrowRight size={20} />
            </Link>
            <ContactButton className="btn glass" />
          </div>
        </div>
        {slides.length > 1 && (
          <div className="controls">
            <b>{String(active + 1).padStart(2, '0')}</b>
            <div className="track">
              <span style={{ width: ((active + 1) * 100) / slides.length + '%' }} />
            </div>
            <span>{String(slides.length).padStart(2, '0')}</span>
            <button onClick={() => slide(-1)} aria-label="이전 슬라이드">
              <ArrowLeft />
            </button>
            <button onClick={() => slide(1)} aria-label="다음 슬라이드">
              <ArrowRight />
            </button>
          </div>
        )}
        {slides.length > 1 && (
          <div className="slide-preview">
            {slides.map((s, i) => (
              <button
                key={s.id}
                data-entry={s.id}
                aria-label={s.title + ' 슬라이드'}
                aria-pressed={active === i}
                onClick={() => set(i)}
              >
                <img src={media(s.image)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <a className="scroll" href="#numbers">
        SCROLL
        <ChevronDown size={19} />
      </a>
    </section>
  )
}
export function Stats() {
  const { home } = useSite()
  return (
    <section className="stats" id="numbers" aria-label="숫자로 보는 원스 다이브">
      <div className="wrap">
        {[
          [UsersRound, '함께하는 회원', '', home.members, '여 명'],
          [Waves, '무료 트레이닝', '월', home.training, '회 이상'],
          [CalendarCheck2, '정기 트레이닝', '월', home.regular, '회'],
          [Plane, '국내외 투어와 MT', '연', home.trips, '회 이상'],
        ].map(([Icon, name, pre, num, unit]) => (
          <div className="stat" key={name} data-stat={name}>
            <Icon />
            <div>
              <span>{name}</span>
              <div>
                {pre} <b>{num}</b>
                {unit}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Reasons() {
  const { home, highlights } = useSite(),
    [active, set] = useState(0),
    selected = usePreview().highlight
  if (!highlights.length) return null
  return (
    <Section tone="reasons-section">
      <div className="why">
        <div className="why-picture">
          <img src={media(home.reasonImage)} loading="lazy" alt="원스 다이브의 프리다이빙 교육" />
        </div>
        <div>
          <span className="eyebrow">WHY ONE’S DIVE</span>
          <h2>원스 다이브를 고르는 이유</h2>
          <div className="reason-list">
            {highlights.map(({ id, title, desc }, i) => {
              const open = selected ? selected === id : active === i
              return (
                <div key={id} data-entry={id}>
                  <button aria-expanded={open} onClick={() => set(open ? -1 : i)}>
                    <small>{String(i + 1).padStart(2, '0')}</small>
                    {title}
                    {open ? <Minus /> : <Plus />}
                  </button>
                  {open && <p>{desc}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Section>
  )
}
export function CourseCard({ c }) {
  return (
    <Link className="card" data-entry={c.id} to={'/courses/' + c.id}>
      <div className="photo">
        <img src={media(c.image)} loading="lazy" alt="" />
        <span className="badge">{c.level}</span>
      </div>
      <div className="cardin">
        <h3>
          {c.title}
          <ArrowUpRight />
        </h3>
        <p>{c.desc}</p>
        <div className="cost">
          {won(c.price)} <small>1인 등록 · VAT 포함</small>
        </div>
      </div>
    </Link>
  )
}
export function Notices({ title = '공지사항' }) {
  const { notices } = useSite()
  return notices.length ? (
    <Section id="notices" title={title} tag="NOTICE">
      {notices.map((n) => (
        <details key={n.id} data-entry={n.id}>
          <summary>
            {n.title} <small>{n.date}</small>
          </summary>
          <p>{n.desc}</p>
        </details>
      ))}
    </Section>
  ) : null
}
export default function Home() {
  const { courses, tours, services } = useSite()
  const available = tours.filter((t) => t.status === '모집 중')
  const featured = featuredTours(tours)
  return (
    <>
      <Hero />
      <Stats />
      <Reasons />
      {services.length > 0 && (
        <Section tag="SERVICES" title="원스 다이브와 함께하기" tone="pale services">
          <div className="grid four">
            {services.map(({ title, link, image, tag, id }) => (
              <Link key={id} data-entry={id} to={targetPage(link)} className="tile">
                <img src={media(image)} loading="lazy" alt="" />
                <span>{tag}</span>
                <h3>
                  {title}
                  <ArrowUpRight />
                </h3>
              </Link>
            ))}
          </div>
        </Section>
      )}
      {courses.some((c) => c.popular) && (
        <Section tag="POPULAR COURSES" title="인기 교육 과정" to="/courses" link="교육 과정 전체 보기">
          <div className="grid">
            {courses
              .filter((c) => c.popular)
              .slice(0, 3)
              .map((c) => (
                <CourseCard key={c.id} c={c} />
              ))}
          </div>
        </Section>
      )}
      <Section tone="pale monthly" tag="CALENDAR" title="이번 달 일정" link="캘린더 보기" to="/calendar">
        <Calendar compact />
      </Section>
      {featured.length > 0 && (
        <Section
          tag="DIVE TOURS"
          title={available.length ? '모집 중인 투어' : '원스 다이브 투어'}
          to="/tours"
        >
          <TourGrid tours={featured.slice(0, 3)} />
        </Section>
      )}
      <Journal />
      <Notices />
      <CTA />
    </>
  )
}
