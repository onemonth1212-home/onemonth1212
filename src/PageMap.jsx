import React, { useState } from 'react'
import {
  NotebookPen,
  Home,
  BookOpen,
  Users,
  School,
  CalendarDays,
  Plane,
  MessagesSquare,
  Send,
  Camera,
  ShoppingBag,
  Inbox,
  Settings,
  ArrowUpRight,
  ChevronRight,
  MousePointerClick,
  Pencil,
  Globe,
  Columns3,
  Bell,
  MessageCircle,
  CircleHelp,
  Youtube,
  Waves,
  Ticket,
  BadgeInfo,
  ShieldCheck,
} from 'lucide-react'
import { media, nav } from './data'
import { featuredTours, communityText } from './content'
import { PagePicker } from './Preview'
import { useSite } from './ui'

const icons = {
  home: Home,
  about: BookOpen,
  instructors: Users,
  courses: School,
  calendar: CalendarDays,
  tours: Plane,
  community: MessagesSquare,
  contact: Send,
  photo: Camera,
  gear: ShoppingBag,
  training: NotebookPen,
  inbox: Inbox,
  settings: Settings,
}
const links = [
  ['home', '홈'],
  ...nav,
  ['photo', '촬영·편집'],
  ['gear', '장비 큐레이션'],
  ['training', '훈련일지'],
  ['inbox', '상담 접수함'],
  ['settings', '사이트 공통 정보'],
]
export const pageLabel = (key) => links.find(([id]) => id === key)?.[1]
export function PageNav({ page, onSelect, disabled, ready }) {
  return (
    <div className="nav-items">
      {links.map(([id, name]) => {
        const Icon = icons[id]
        const section = { home: '사이트 메뉴', photo: '홈에서 연결되는 페이지', training: '운영·설정' }[
          id
        ]
        return (
          <React.Fragment key={id}>
            {section && <small>{section}</small>}
            <button
              disabled={disabled || (!ready && id !== 'inbox')}
              aria-pressed={id === page}
              onClick={() => onSelect(id)}
            >
              <Icon />
              {name}
            </button>
          </React.Fragment>
        )
      })}
    </div>
  )
}

const headings = {
  about: '원스 다이브 이야기',
  instructors: '강사 소개',
  courses: '다이빙 교육',
  calendar: '수업과 투어 일정',
  tours: '다이빙 투어',
  contact: '문의하기',
  photo: '촬영·편집',
  gear: '장비 큐레이션',
}
const names = (items = []) =>
  items
    .map((i) => i.title)
    .slice(0, 3)
    .join(' · ') || '등록된 내용이 없습니다'
export function pageAreas(page, d) {
  const c = d.community,
    h = d.home,
    s = d.settings,
    hero = d.slides[0]
  const row = (selector, title, detail, tab, field, art, shared, visible = true) => ({
    selector,
    title,
    detail,
    tab,
    field,
    art,
    shared,
    visible,
  })
  const banner =
    page === 'home'
      ? row(
          '.hero',
          hero.title + ' ' + (hero.second || ''),
          '메인 슬라이드 ' + d.slides.length + '장 · 제목, 사진, 버튼',
          'slides',
          '',
          hero.image,
        )
      : row(
          '.banner',
          page === 'community' ? c.title : headings[page],
          page === 'community' ? communityText(c.desc, h) : '상단 배경 사진',
          page === 'community' ? 'community' : 'covers',
          page === 'community' ? 'title' : page,
          d.covers[page],
        )
  const stats = row(
    '#numbers',
    '숫자로 보는 원스 다이브',
    '회원 ' +
      h.members +
      '여 명 · 무료 트레이닝 월 ' +
      h.training +
      '회 이상 · 정기 월 ' +
      h.regular +
      '회',
    'home',
    'members',
    Waves,
    '홈·소개·커뮤니티',
  )
  const reasons = row(
    '.reasons-section',
    '원스 다이브를 고르는 이유',
    names(d.highlights),
    'highlights',
    '',
    h.reasonImage,
    '홈·소개',
  )
  const photo = row(
    '.why-picture',
    '선택 이유 대표 사진',
    '교육을 소개하는 대표 사진',
    'home',
    'reasonImage',
    h.reasonImage,
    '홈·소개',
  )
  const contact = row(
    '.cta',
    h.footerTitle,
    h.footerDesc,
    'home',
    'footerTitle',
    h.footerImage,
    '홈·소개·강사',
  )
  const faq = row(
    '#faq',
    page === 'community' ? c.faqTitle : '자주 묻는 질문',
    names(d.questions),
    'questions',
    '',
    CircleHelp,
    '교육·커뮤니티·문의',
    page !== 'community' || c.showFaq,
  )
  const notices = row(
    '#notices',
    page === 'community' ? c.noticesTitle : '공지사항',
    names(d.notices),
    'notices',
    '',
    Bell,
    '홈·커뮤니티',
    page !== 'community' || c.showNotices,
  )
  const journal = page === 'community' ? c.journalTitle : '후기와 사진'
  const logs = [
    row(
      '#journal',
      journal + ' · 수강생 후기',
      names(d.testimonials),
      'testimonials',
      '',
      MessageCircle,
      '홈·커뮤니티·교육',
      page !== 'community' || c.showJournal,
    ),
    row(
      '',
      journal + ' · 투어 사진',
      '바다 갤러리 사진 추가, 순서 변경',
      'photos',
      '바다',
      d.photos.find((p) => p.group === '바다')?.image || Camera,
      '홈·커뮤니티·투어·촬영',
      page !== 'community' || c.showJournal,
    ),
    row(
      page === 'community' ? '#videos' : '',
      page === 'community' ? c.videosTitle : journal + ' · 유튜브',
      d.videos.length ? names(d.videos) : '원먼스 최신 영상 3개 자동 표시',
      'videos',
      '',
      Youtube,
      '홈·커뮤니티',
      page !== 'community' || c.showVideos,
    ),
  ]
  const calendar = row(
    '.month-grid',
    '수업과 투어 일정',
    '날짜 선택, 기간 일정과 반복 수업 등록',
    'events',
    '',
    CalendarDays,
    '홈·캘린더',
  )
  const courses = row(
    '.prices',
    '과정과 가격',
    names(d.courses),
    'courses',
    '',
    d.courses[0]?.image || School,
    '교육·홈·문의',
  )
  const tours = row(
    'main .section:first-of-type .grid',
    '다이빙 투어',
    names(d.tours),
    'tours',
    '',
    d.tours[0]?.image || Plane,
    '투어·홈·캘린더',
  )
  const parts = {
    home: [
      stats,
      reasons,
      photo,
      row(
        '.services',
        '원스 다이브와 함께하기',
        names(d.services),
        'services',
        '',
        d.services[0]?.image || Columns3,
      ),
      {
        ...courses,
        title: '인기 교육 과정',
        detail: names(d.courses.filter((i) => i.popular)),
        selector: '.section:has(a[href="/courses"].more)',
      },
      { ...calendar, title: '이번 달 일정', selector: '.monthly' },
      {
        ...tours,
        selector: '.section:has(a[href="/tours"].more)',
        title: d.tours.some((t) => t.status === '모집 중') ? '모집 중인 투어' : '원스 다이브 투어',
        detail: names(featuredTours(d.tours)),
      },
      ...logs,
      notices,
      contact,
    ],
    about: [
      stats,
      row('#story', h.storyTitle, h.story, 'home', 'storyTitle', h.storyImage),
      reasons,
      photo,
      row(
        '#standards .rows',
        '원스 다이브의 안전 기준',
        '수상레저사업 등록번호',
        'settings',
        'marine',
        ShieldCheck,
        '소개·모든 페이지 하단',
      ),
      row(
        '#standards aside',
        '더모스트타임즈 · 대표 인터뷰',
        '기사로 연결되는 주소',
        'settings',
        'article',
        BookOpen,
      ),
      contact,
    ],
    instructors: [
      row(
        '.profile',
        '강사 프로필',
        names(d.instructors),
        'instructors',
        '',
        d.instructors[0]?.image || Users,
        '강사·교육·문의',
      ),
      contact,
    ],
    courses: [courses, faq],
    calendar: [
      calendar,
      row(
        '.legend',
        'Google 캘린더 연결',
        '수업 일정, 수업 가능, 투어 일정, 수업 불가',
        'settings',
        'cal0',
        Globe,
        '홈·캘린더',
      ),
    ],
    tours: [
      tours,
      row(
        'main .gallery',
        '다녀온 바다',
        '지난 투어 사진 모음',
        'photos',
        '바다',
        Camera,
        '홈·커뮤니티·투어·촬영',
      ),
    ],
    community: [
      row(
        '.training-invite',
        '훈련일지 작성',
        '학생 일지 확인 · 답글 · 엑셀 다운로드',
        'training',
        '',
        NotebookPen,
      ),
      notices,
      row(
        '#benefits',
        c.benefitTitle,
        c.benefits.map((b) => b.title).join(' · ') || '회원 혜택을 추가하세요',
        'community',
        'benefitTitle',
        Ticket,
      ),
      row('#benefits .pre', '회원 가입·상담 안내', s.membership, 'community', 'membership', Send),
      ...logs.slice(0, 2),
      row(
        '#posts',
        c.postsTitle,
        names(d.posts),
        'posts',
        '',
        d.posts[0]?.image || BookOpen,
        '',
        c.showPosts,
      ),
      logs[2],
      faq,
      row(
        '',
        '표시할 콘텐츠와 영역 제목',
        '공지사항, 후기와 사진, 블로그, 유튜브, 자주 묻는 질문',
        'community',
        'showNotices',
        Columns3,
      ),
    ],
    contact: [
      row('#form', '상담 신청', '접수한 문의를 확인하고 처리합니다.', 'inbox', '', Inbox),
      row(
        '',
        '카카오톡 문의',
        '카카오톡 채팅 주소 변경',
        'settings',
        'kakao',
        MessageCircle,
        '모든 페이지',
      ),
      faq,
    ],
    photo: [
      row(
        '.gallery',
        '풀장·바다 사진',
        '갤러리 사진과 설명',
        'photos',
        '',
        Camera,
        '바다 사진은 홈·커뮤니티·투어',
      ),
      row('main aside', '사진·영상 촬영 세션', s.shoot, 'settings', 'shoot', BadgeInfo),
    ],
    gear: [
      row(
        'main .grid',
        '장비별 스마트스토어 연결',
        s.store || '스토어 주소 설정',
        'settings',
        'store',
        ShoppingBag,
      ),
    ],
  }
  return [
    banner,
    ...parts[page],
    row(
      'footer',
      '페이지 하단 · 사업자 정보',
      '전화, 이메일, 등록번호',
      'settings',
      'phone',
      Settings,
      '모든 페이지',
    ),
  ]
}

export default function PageMap({ page, open }) {
  const data = useSite()
  const [picker, pick] = useState(false)
  const path = page === 'home' ? '' : '/' + page
  const areas = pageAreas(page, data)
  const [first, ...sections] = areas
  const select = (row, id) => {
    pick(false)
    open(
      row.tab,
      id && Array.isArray(data[row.tab]) && data[row.tab].find((x) => x.id === id),
      row.field,
      row === first ? (page === 'home' ? '첫 화면' : '상단 배너') : row.title,
    )
  }
  return (
    <div className="page-map">
      <div className="map-top">
        <h2>
          {pageLabel(page)} <small>페이지 편집</small>
        </h2>
        <a target="_blank" rel="noreferrer" href={path || '/'}>
          공개 페이지
          <ArrowUpRight size={16} />
        </a>
      </div>
      <p>사이트에 보이는 순서입니다. 수정할 영역을 선택하세요.</p>
      <button className="pick-launch" onClick={() => pick(true)}>
        <MousePointerClick size={17} />
        실제 화면에서 선택
      </button>
      <button className="page-top" onClick={() => select(first)}>
        <img src={media(first.art)} alt="" />
        <div>
          <small>
            {page === 'home' ? '첫 화면' : '상단 배너'} <Pencil size={13} />
          </small>
          <strong>{first.title}</strong>
          <span>{first.detail}</span>
        </div>
        <ChevronRight />
      </button>
      <div className="map-rows">
        {sections.map(({ title, art: Art, detail, shared, visible }, i) => (
          <button className="map-row" key={i} onClick={() => select(sections[i])}>
            <span className="map-art">
              {typeof Art === 'string' ? <img src={media(Art)} alt="" /> : <Art size={22} />}
            </span>
            <div>
              <strong>{title}</strong>
              <small>{detail}</small>
              {(!visible || shared) && (
                <div className="row-meta">
                  {!visible && <em>숨김</em>}
                  {shared && <span>{shared}에 함께 반영</span>}
                </div>
              )}
            </div>
            <ChevronRight size={18} />
          </button>
        ))}
      </div>
      {picker && (
        <PagePicker
          path={path || '/'}
          name={pageLabel(page)}
          areas={areas}
          choose={select}
          close={() => pick(false)}
        />
      )}
    </div>
  )
}
