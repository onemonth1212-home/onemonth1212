import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  NotebookPen,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Instagram,
  Youtube,
  Send,
} from 'lucide-react'
import { nav, instagram, youtube, blog, safeLink, media, initial } from './data'
export const Context = createContext({ data: initial })
export const usePreview = () => useContext(Context).preview || {}
export const useSite = () => useContext(Context).data
const isMyPageUrl = 'https://www.ismypage.com/'

function IsMyPageLogo() {
  return (
    <strong className="ismypage-logo">
      <img src="/ismypage-mark.svg" width="20" height="20" alt="" />
      IsMyPage
    </strong>
  )
}

export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="원스 다이브 홈">
      <img src="/logo.svg" alt="" />
      <span>
        ONE'S DIVE<small>DIVING & TOUR</small>
      </span>
    </Link>
  )
}
export function Social() {
  return (
    <div className="social">
      <a href={instagram} target="_blank" rel="noreferrer" aria-label="인스타그램">
        <Instagram />
      </a>
      <a href={youtube} target="_blank" rel="noreferrer" aria-label="유튜브">
        <Youtube />
      </a>
    </div>
  )
}
export function Header() {
  const preview = usePreview().path
  const { pathname } = useLocation(),
    [open, toggle] = useState(false),
    [scrolled, scroll] = useState(!preview && window.scrollY > 35)
  useEffect(() => {
    if (preview) return
    let check = () => scroll(window.scrollY > 35)
    window.addEventListener('scroll', check)
    return () => window.removeEventListener('scroll', check)
  }, [])
  useEffect(() => {
    toggle(false)
  }, [pathname])
  return (
    <header
      className={open || scrolled || pathname !== '/' ? 'solid' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false)
      }}
    >
      <div className="topbar">
        <div className="brand-pair">
          <Logo />
          <X className="brand-cross" aria-hidden="true" strokeWidth={1.6} />
          <a
            className="partner-link"
            href={isMyPageUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            aria-label="IsMyPage 공식 사이트 (새 탭)"
          >
            <IsMyPageLogo />
          </a>
        </div>
        <nav className={open ? 'open' : ''}>
          {nav.map(([url, label]) => (
            <NavLink key={url} to={'/' + url} onClick={() => toggle(false)}>
              {label}
            </NavLink>
          ))}
          <NavLink className="journal-mobile" to="/training" onClick={() => toggle(false)}>
            훈련일지
          </NavLink>
        </nav>
        <NavLink
          to="/training"
          className="journal-shortcut"
          aria-label="훈련일지"
          onClick={() => toggle(false)}
        >
          <NotebookPen size={16} />
          훈련일지
        </NavLink>
        <Social />
        <button
          className="hamb"
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
export function Talk({ label = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 3C7.7 3 1 8.3 1 14.7c0 4.2 2.8 7.8 7 9.9l-1.6 5c-.2.6.3.8.7.6l6.5-3.9 2.4.2c8.3 0 15-5.3 15-11.8S24.3 3 16 3Z"
      />
      {label && (
        <text
          x="16"
          y="18"
          fill="#ffe500"
          textAnchor="middle"
          fontSize="9"
          fontWeight="950"
          fontFamily="Arial"
        >
          TALK
        </text>
      )}
    </svg>
  )
}
export function Dialog({ close, children, label, className }) {
  const ref = useRef()
  useEffect(() => {
    let d = ref.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-in">
        <button type="button" className="close" onClick={close} aria-label="닫기">
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function ContactButton({
  children = '카카오톡 문의',
  className = 'btn primary',
  params = '',
  floating = false,
}) {
  const { settings } = useSite(),
    [open, set] = useState(false),
    href = safeLink(settings.kakao)
  const props = {
    className: floating ? 'floating' : className,
    'aria-label': floating ? '카카오톡 문의' : undefined,
  }
  const content = floating ? (
    <Talk label />
  ) : (
    <>
      <Talk />
      {children}
    </>
  )
  return href ? (
    <a {...props} href={href} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    <>
      <button {...props} onClick={() => set(true)}>
        {content}
      </button>
      {open && (
        <Dialog close={() => set(false)}>
          <span className="eyebrow">CONTACT</span>
          <h2>원스 다이브 문의</h2>
          <p>
            카카오톡 1:1 채팅은 준비 중입니다. 상담 내용을 남겨주시거나 인스타그램으로 메시지를
            보내주세요.
          </p>
          <div className="stack">
            <Link className="btn primary" to={'/contact' + params + '#form'} onClick={() => set(false)}>
              문의 양식 작성하기 <ArrowRight />
            </Link>
            <a className="btn outline" href={instagram} target="_blank" rel="noreferrer">
              <Instagram /> 인스타그램 DM <ArrowUpRight />
            </a>
          </div>
        </Dialog>
      )}
    </>
  )
}
export function Banner({ label, title, desc, image = 'hero' }) {
  const { covers } = useSite()
  const path = useLocation().pathname
  const cover = path.split('/').filter(Boolean).length === 1 ? covers[path.slice(1)] : null
  return (
    <div
      className="banner"
      style={{
        backgroundImage:
          'linear-gradient(90deg,#041b34ee,#05254155),url("' + media(cover || image) + '")',
      }}
    >
      <div className="wrap">
        <span className="eyebrow">{label}</span>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
    </div>
  )
}
export function Section({ id, tag, title, link, to, children, tone = '', note }) {
  return (
    <section id={id} className={'section ' + tone}>
      <div className="wrap">
        {title && (
          <div className="sectionhead">
            <div>
              {tag && <span className="eyebrow">{tag}</span>}
              <h2>{title}</h2>
              {note && <p>{note}</p>}
            </div>
            {to && (
              <Link className="more" to={to}>
                {link || '전체 보기'}
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
export function Tabs({ options, current, change }) {
  return (
    <div className="tabs">
      {options.map((o) => (
        <button key={o} aria-pressed={current === o} onClick={() => change(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}
export function Rows({ rows }) {
  return (
    <dl className="rows">
      {rows
        .filter((r) => r[1])
        .map(([k, v, id]) => (
          <div key={id || k} data-entry={id} data-row={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
    </dl>
  )
}
export function FAQ({ title = '자주 묻는 질문' }) {
  const { questions } = useSite()
  if (!questions.length) return null
  return (
    <Section id="faq" tag="FAQ" title={title}>
      {questions.map(({ title: q, desc: a, id }) => (
        <details key={id} data-entry={id}>
          <summary>
            {q}
            <Plus size={20} />
          </summary>
          <p>
            {a}{' '}
            {id === 'q9' && (
              <a
                className="textlink"
                href="https://dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/"
                target="_blank"
                rel="noreferrer"
              >
                DAN 권고 보기
              </a>
            )}
          </p>
        </details>
      ))}
    </Section>
  )
}
export function CTA() {
  const { home } = useSite()
  return (
    <section
      className="cta"
      style={{
        backgroundImage: 'linear-gradient(#05233a85,#02182cbd),url("' + media(home.footerImage) + '")',
      }}
    >
      <div className="wrap">
        <h2>{home.footerTitle}</h2>
        <p>{home.footerDesc}</p>
        <ContactButton className="btn white" />
      </div>
    </section>
  )
}
export function Business() {
  const { settings: s } = useSite()
  return (
    <div className="biz">
      <span>원먼스 다이빙&투어</span>
      <span>대표 정영훈</span>
      <span>경기도 성남시 중원구 산성대로 106, 원진빌딩 3층 B354호</span>
      <br />
      <span>사업자등록번호 413-10-56785</span>
      <span>국내외여행업 제2026-000004호</span>
      {s.sales && <span>통신판매업 {s.sales}</span>}
      {s.marine && <span>수상레저사업 {s.marine}</span>}
      <span>호스팅 Vercel</span>
      <br />
      {s.phone && <span>전화 {s.phone}</span>}
      {s.email && <span>이메일 {s.email}</span>}
    </div>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="flex">
          <Logo />
          <Social />
        </div>
        <Business />
        <div className="footlinks">
          <Link to="/terms">이용약관</Link>
          <Link to="/privacy">개인정보처리방침</Link>
          <a href={blog}>네이버 블로그</a>
          <Link to="/admin">관리자</Link>
        </div>
        <small>© ONE’S DIVE. All rights reserved.</small>
      </div>
      <div className="site-credit">
        <a href={isMyPageUrl} target="_blank" rel="sponsored noopener noreferrer">
          이 사이트는 <IsMyPageLogo /> 제작의뢰를 통해 만들었습니다.
        </a>
      </div>
    </footer>
  )
}
export function Actions({ interest = '', label = '상담 신청하기' }) {
  let params = '?interest=' + encodeURIComponent(interest)
  return (
    <div className="actions">
      <Link className="btn primary" to={'/contact' + params + '#form'}>
        {label} <Send size={17} />
      </Link>
      <ContactButton params={params} className="btn outline" />
    </div>
  )
}
