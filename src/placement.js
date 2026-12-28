import { pages, featuredTours } from './content.js'
import { communityBlocks, editedSite, entries } from './management.js'
import { today } from './dates.js'

export const locations = {
  events: [
    ['calendar', '월간 일정'],
    ['', '이번 달 가까운 일정 5개'],
  ],
  tours: [
    ['tours', '투어 목록·상세'],
    ['', '추천 투어 최대 3개'],
    ['calendar', '날짜가 지정된 투어'],
  ],
  photos: [
    ['photo', '풀장·바다'],
    ['tours', '다녀온 바다'],
    ['community', '투어 사진'],
    ['', '투어 사진'],
  ],
  courses: [
    ['courses', '가격표·상세'],
    ['', '인기 과정 최대 3개'],
    ['contact', '관심 과정'],
  ],
  instructors: [
    ['instructors', '강사 프로필'],
    ['courses', '교육 상세'],
    ['contact', '희망 강사'],
  ],
  notices: [
    ['community', '공지사항'],
    ['', '공지사항'],
  ],
  community: [['community', '배너·회원 혜택·콘텐츠']],
  posts: [['community', '프리다이빙 이야기']],
  videos: [
    ['community', '영상·후기와 사진'],
    ['', '후기와 사진'],
  ],
  slides: [['', '첫 화면']],
  home: [
    ['', '활동 수치·하단 문의'],
    ['about', '소개글'],
    ['community', '회원 혜택'],
  ],
  services: [['', '서비스 카드']],
  highlights: [
    ['', '선택 이유'],
    ['about', '선택 이유'],
  ],
  covers: [['about', '각 메뉴 상단 배너']],
  testimonials: [
    ['', '후기와 사진'],
    ['community', '후기와 사진'],
    ['courses', '교육 상세'],
  ],
  questions: [
    ['community', '자주 묻는 질문'],
    ['courses', '교육 목록·상세'],
    ['contact', '문의 하단'],
  ],
  settings: [
    ['', '공통 연락처'],
    ['about', '기사·등록 정보'],
    ['community', '가입 안내'],
    ['calendar', 'Google 일정'],
    ['gear', '장비 구매처'],
    ['photo', '촬영 안내'],
  ],
}
export const pageName = (key) => pages[key] || '홈'

// Build draft views with the same transformations as persistence, without uploading or writing.
export function draftSite(data, tab, draft, batch) {
  const x = { ...draft }
  if (batch) x.batch = x.batch || []
  if (tab === 'events' && !x.date) x.date = today()
  if (tab === 'courses') Object.assign(x, { price: x.price || 0, level: x.level || '' })
  if (tab === 'community')
    x.benefits = x.benefits.map((b) => ({ ...b, desc: b.desc || '설명을 입력하세요' }))
  const values = entries(tab, x, batch)
  if (batch) values.forEach((v, i) => (v.id = 'new-photo-' + i))
  return editedSite(data, tab, x.id, values)
}

export function placements(tab, x, field, data, batch = false) {
  const results = []
  const show = (page, part, selector, options = {}) =>
    results.push({
      path: '/' + page,
      label: pageName(page.split(/[/?]/)[0]) + ' › ' + part,
      selector,
      ...options,
    })
  const hidden = (key) => (!data.community['show' + key] ? '커뮤니티에서 이 영역을 숨겼습니다.' : '')
  const entry = '[data-entry="' + (batch ? 'new-photo-0' : CSS.escape(String(x.id))) + '"]'
  const sample = data.courses[0]?.id
  const detailRow = (parent, labels) =>
    labels[field] ? parent + ' [data-row="' + labels[field] + '"]' : parent
  const coachRow = detailRow('#coach-' + CSS.escape(String(x.id)), {
    free: '프리다이빙 교육',
    safety: '안전·심판',
    scuba: '스쿠버·응급처치',
    sea: '바다·여행',
    channel: '채널',
  })
  const courseRow = detailRow('#course-info .rows', {
    target: '추천 대상',
    condition: '참가 조건',
    depth: '최대 수심',
    plan: '교육 순서',
    sessions: '회차와 일정',
    price: '교육비 (VAT 포함)',
    group: '교육비 (VAT 포함)',
    coach: '담당 강사',
    place: '수업 장소',
  })
  const tripRow = detailRow('#tour-info .rows', {
    startDate: '출발 일정',
    endDate: '출발 일정',
    date: '출발 일정',
    capacity: '인원',
    booked: '인원',
    guides: '인원',
    cost: '참가 비용',
    condition: '참가 자격',
    includes: '포함',
    excludes: '불포함',
    stay: '숙소',
    flight: '항공편',
    packing: '준비물',
    insurance: '보험 안내',
  })
  const gallery = { photo: x.group, journal: '투어 사진' }
  const journal = (page, option = {}) =>
    show(page, '후기와 사진', entry, {
      ...option,
      notice: page ? hidden('Journal') || (option.journal === '유튜브' ? hidden('Videos') : '') : '',
    })
  const calendar = (day) =>
    show('calendar', '월간 일정', '.month-grid ' + entry, { month: (day || today()).slice(0, 7) })
  const to =
    field === 'link' || field === 'button'
      ? '누르면 ' + (x.link === 'scuba' ? '스쿠버 교육' : pageName(x.link)) + ' 페이지가 열립니다.'
      : ''
  switch (tab) {
    case 'community': {
      const block = communityBlocks.find(
        ([key]) => field === 'show' + key || field === key.toLowerCase() + 'Title',
      )
      if (block) {
        const [key, name, links] = block
        const empty = ['Notices', 'Posts', 'Faq'].includes(key) && !data[links[0]].length
        show('community', name, '#' + key.toLowerCase() + ' .sectionhead', {
          notice: hidden(key) || (empty ? '등록된 내용이 있어야 표시됩니다.' : ''),
        })
      } else if (field?.startsWith('benefit-')) {
        show('community', '회원 혜택', '#benefits [data-entry="' + CSS.escape(field.slice(8)) + '"]')
      } else if (field === 'interest') {
        show(
          'contact?interest=' + encodeURIComponent(x.interest || '') + '#form',
          '관심 과정',
          '[name="interest"]',
        )
        show('community', '상담 버튼', '#benefits .actions')
      } else if (['benefitTitle', 'membership', 'button', 'benefits'].includes(field)) {
        show(
          'community',
          '회원 혜택',
          {
            benefitTitle: '#benefits .sectionhead',
            membership: '#benefits .pre',
            button: '#benefits .actions',
            benefits: '#benefits .rows',
          }[field],
        )
      } else show('community', '상단 배너', '.banner')
      break
    }
    case 'home': {
      if (field === 'reasonImage')
        for (const page of ['', 'about']) show(page, '선택 이유', '.why-picture')
      else if (field?.startsWith('story')) show('about', '브랜드 소개', '#story .duo')
      else if (field?.startsWith('footer'))
        for (const page of ['', 'about', 'instructors']) show(page, '하단 문의', '.cta')
      else {
        const index = ['members', 'training', 'regular', 'trips'].indexOf(field)
        for (const page of ['', 'about'])
          show(page, '활동 수치', index < 0 ? '#numbers' : '.stat:nth-child(' + (index + 1) + ')')
        show('community', '회원 혜택', '#benefits .rows', {
          hint: '활동 수치와 연결된 문구에 반영됩니다.',
        })
      }
      break
    }
    case 'covers':
      show(field || 'about', '상단 배너', '.banner')
      break
    case 'slides':
      show('', '첫 화면', '.hero', { slide: x.id, hint: to })
      break
    case 'services':
      show('', '서비스 카드', entry, { hint: to })
      break
    case 'highlights':
      for (const page of ['', 'about']) show(page, '선택 이유', entry, { highlight: x.id })
      break
    case 'instructors':
      show('instructors', '강사 프로필', coachRow, { fallback: '#coach-' + CSS.escape(x.id) + ' .wrap' })
      break
    case 'notices':
      for (const page of ['community', ''])
        show(page, '공지사항', entry, { notice: page ? hidden('Notices') : '' })
      break
    case 'questions':
      for (const page of ['community', 'courses', 'contact'])
        show(page, '자주 묻는 질문', entry, { notice: page === 'community' ? hidden('Faq') : '' })
      if (sample) show('courses/' + sample, '상세 페이지', entry)
      break
    case 'posts':
      show('community', '블로그 글', entry, { notice: hidden('Posts'), hint: x.url })
      break
    case 'videos':
      show('community', '유튜브 영상', '#videos ' + entry, { notice: hidden('Videos') })
      for (const page of ['', 'community']) journal(page, { journal: '유튜브' })
      break
    case 'photos':
      show('photo', x.group + ' 사진', entry, {
        ...gallery,
        notice: batch && !x.batch?.length ? '사진을 선택하면 여기에 표시됩니다.' : '',
      })
      if (x.group === '바다') {
        show('tours', '다녀온 바다', entry)
        for (const page of ['', 'community']) journal(page, gallery)
      }
      break
    case 'testimonials':
      for (const page of ['', 'community']) journal(page)
      if (sample) show('courses/' + sample, '교육 상세 후기', entry)
      break
    case 'events':
      calendar(x.date)
      if (x.repeat > 1)
        results[0].hint = '매주 ' + x.repeat + '회 등록됩니다. 선택한 달의 일정만 보여드립니다.'
      if (x.date?.startsWith(today().slice(0, 7)))
        show('', '이번 달 일정', '.monthly ' + entry, {
          hint: '남은 일정 중 가까운 5개만 표시됩니다.',
          missing: '이번 달 가까운 일정 5개에 포함되지 않습니다.',
        })
      break
    case 'courses': {
      const list = () =>
        show('courses' + (x.type === '스쿠버다이빙' ? '?type=scuba' : ''), '가격표', '.prices ' + entry)
      const detail = () =>
        show(
          'courses/' + x.id,
          '과정 상세',
          ['title', 'image', 'desc', 'level'].includes(field) ? '.banner' : courseRow,
          { fallback: '#course-info .rows' },
        )
      const front = () =>
        show('', '인기 교육 과정', entry, {
          notice: !data.courses
            .filter((c) => c.popular)
            .slice(0, 3)
            .some((c) => c.id === x.id)
            ? '홈에는 인기 과정으로 선택한 목록 중 첫 3개만 표시됩니다.'
            : '',
        })
      if (field === 'popular' && x.popular) front()
      if (['target', 'condition', 'plan', 'sessions', 'place', 'coach'].includes(field)) {
        detail()
        list()
      } else {
        list()
        detail()
      }
      if (x.popular && field !== 'popular') front()
      break
    }
    case 'tours': {
      const list = () => show('tours', '투어 목록', entry)
      const detail = () =>
        show(
          'tours/' + x.id,
          '투어 상세',
          field === 'gallery' && x.gallery?.length
            ? '#tour-gallery .gallery'
            : ['image', 'desc', 'title'].includes(field)
              ? '.banner'
              : field === 'plan'
                ? '#tour-info .pre'
                : tripRow,
          { fallback: '#tour-info .wrap' },
        )
      const hasDate = x.startDate && x.calendar !== false
      if (field === 'calendar' && hasDate) calendar(x.startDate)
      if (
        [
          'plan',
          'condition',
          'includes',
          'excludes',
          'packing',
          'insurance',
          'stay',
          'flight',
          'gallery',
        ].includes(field)
      ) {
        detail()
        list()
      } else {
        list()
        detail()
      }
      if (hasDate && field !== 'calendar') calendar(x.startDate)
      if (featuredTours(data.tours).some((t) => t.id === x.id)) show('', '추천 투어', entry)
      break
    }
    case 'settings':
      if (field?.startsWith('cal'))
        show('calendar', 'Google 일정', '.month-grid', {
          hint: 'Google 일정은 저장 후 외부 피드가 갱신되면 반영됩니다.',
        })
      else if (field === 'store') show('gear', '장비 구매처', '.grid', { hint: x.store })
      else if (field === 'article') show('about', '대표 인터뷰', '#standards aside', { hint: x.article })
      else if (field === 'membership') show('community', '가입 안내', '#benefits .pre')
      else if (field === 'shoot') show('photo', '촬영 안내', 'main aside')
      else if (field === 'kakao' || !field)
        show('', '카카오톡 문의', '.hero .actions', {
          hint: x.kakao || '주소가 비어 있어 문의 양식과 인스타그램으로 안내합니다.',
        })
      else {
        show('', '모든 페이지 하단', 'footer .biz')
        if (field === 'marine') show('about', '안전 기준', '#standards .rows')
      }
      break
  }
  return results
}
