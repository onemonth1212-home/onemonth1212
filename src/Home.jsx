import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ChevronDown,
  UsersRound,
  CalendarDays,
  Plane,
  ShieldCheck,
  UserRoundCheck,
  Camera,
  HeartHandshake,
  Waves,
  CalendarCheck2,
  Glasses,
} from 'lucide-react'
import { media, reasons, won } from './data'
import { Section, ContactButton, CTA, useSite } from './ui'
import { TourGrid, Journal } from './Stories'
import { Calendar } from './Schedule'

const slides = [
  [
    'hero',
    'FREEDIVING & SCUBA',
    '안전하게 배우고,',
    '함께 바다로',
    '체계적인 커리큘럼을 바탕으로 안전하고 책임감 있는 교육 서비스를 제공합니다.',
    '교육 과정 보기',
    '/courses',
  ],
  [
    'manta',
    'DIVING TOUR',
    '새로운 바다를,',
    '함께 만나요',
    '시밀란의 리브어보드부터 이시가키의 만타까지, 원먼스와 떠나는 다이빙 여행.',
    '투어 둘러보기',
    '/tours',
  ],
  [
    'scuba',
    'PADI SCUBA DIVING',
    '첫 호흡부터,',
    '더 깊은 바다까지',
    '오픈 워터부터 다이브마스터까지, 단계별로 배우는 PADI 스쿠버다이빙.',
    '스쿠버 교육 보기',
    '/courses?type=scuba',
  ],
]
function Hero() {
  const [index, set] = useState(0),
    touch = useRef(0)
  const [image, tag, first, last, desc, btn, url] = slides[index]
  const slide = (n) => set((i) => (i + n + slides.length) % slides.length)
  return (
    <section
      className="hero"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let d = touch.current - e.changedTouches[0].clientX
        if (Math.abs(d) > 65) slide(d > 0 ? 1 : -1)
      }}
    >
      <img
        className={'heroimg slide' + index}
        key={image}
        src={media(image)}
        alt=""
        fetchPriority="high"
      />
      <div className="herowrap">
        <div className="herocopy" key={tag} aria-live="polite">
          <div className="hero-tag">{tag}</div>
          <h1>
            {first}
            <br />
            {last}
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
        <div className="controls">
          <button onClick={() => slide(-1)} aria-label="이전 슬라이드">
            <ArrowLeft />
          </button>
          <button onClick={() => slide(1)} aria-label="다음 슬라이드">
            <ArrowRight />
          </button>
          <b>0{index + 1}</b>
          <div className="track">
            <span style={{ width: ((index + 1) * 100) / slides.length + '%' }} />
          </div>
          <span>03</span>
        </div>
      </div>
      <a className="scroll" href="#numbers">
        SCROLL
        <ChevronDown size={19} />
      </a>
    </section>
  )
}
export function Stats() {
  return (
    <section className="stats" id="numbers" aria-label="숫자로 보는 원스 다이브">
      <div className="wrap">
        {[
          [UsersRound, '함께하는 회원', '', '300', '여 명'],
          [Waves, '무료 트레이닝', '월', '10', '회 이상'],
          [CalendarCheck2, '정기 트레이닝', '월', '1', '회'],
          [Plane, '국내외 투어와 MT', '연', '10', '회 이상'],
        ].map(([Icon, name, pre, num, unit]) => (
          <div className="stat" key={name}>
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
  return (
    <Section title="원스 다이브를 고르는 이유" tag="WHY ONE’S DIVE">
      <div className="reasons">
        {reasons.map(([title, desc], i) => {
          const Icon = [ShieldCheck, UserRoundCheck, Glasses, HeartHandshake, Camera][i]
          return (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          )
        })}
      </div>
    </Section>
  )
}
export function CourseCard({ c }) {
  return (
    <Link className="card" to={'/courses/' + c.id}>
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
export function Notices() {
  const { notices } = useSite()
  return notices.length ? (
    <Section title="공지사항" tag="NOTICE">
      {notices.map((n) => (
        <details key={n.id}>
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
  const { courses, tours } = useSite()
  const available = tours.filter((t) => t.status === '모집 중')
  const featured = available.length
    ? available
    : tours.filter((t) => t.status === '오픈 예정').concat(tours.filter((t) => t.status === '지난 투어'))
  return (
    <>
      <Hero />
      <Stats />
      <Reasons />
      <Section tag="SERVICES" title="원스 다이브와 함께하기" tone="pale">
        <div className="grid four">
          {[
            ['다이빙 교육', 'courses', 'pool'],
            ['다이빙 투어', 'tours', 'boat'],
            ['촬영·편집', 'photo', 'camera'],
            ['장비 큐레이션', 'gear', 'gear'],
          ].map(([title, url, img]) => (
            <Link key={title} to={'/' + url} className="tile">
              <img src={media(img)} loading="lazy" alt="" />
              <h3>
                {title}
                <ArrowUpRight />
              </h3>
            </Link>
          ))}
        </div>
      </Section>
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
      <Section tone="pale" tag="CALENDAR" title="이번 달 일정" link="캘린더 보기" to="/calendar">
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
