import { calendarTypes, statusList } from './data.js'
import { destinations, pages, youtubeId } from './content.js'
import { today, expandWeekly } from './dates.js'
export const tabs = {
  inbox: '상담 문의',
  events: '캘린더',
  tours: '투어',
  photos: '사진',
  courses: '과정·가격',
  instructors: '강사',
  notices: '공지',
  community: '커뮤니티',
  posts: '블로그 글',
  videos: '유튜브 영상',
  slides: '메인 슬라이드',
  home: '홈·소개글',
  services: '서비스 카드',
  highlights: '선택 이유',
  covers: '페이지 배너',
  testimonials: '수강 후기',
  questions: '자주 묻는 질문',
  settings: '연결·사이트 정보',
}
export const singleTabs = ['home', 'settings', 'covers', 'community']
export const communityBlocks = [
  ['Notices', '공지사항', ['notices']],
  ['Journal', '후기와 사진', ['testimonials', 'photos']],
  ['Posts', '블로그', ['posts']],
  ['Videos', '유튜브', ['videos']],
  ['Faq', '자주 묻는 질문', ['questions']],
]
export const schema = {
  community: [
    ['상단 배너', { title: '페이지 제목', desc: '소개 문구', image: '배너 사진' }],
    [
      '회원 혜택',
      {
        benefitTitle: '영역 제목',
        benefits: '혜택 목록',
        membership: '회원 가입 방법·입장료 안내',
        button: '상담 버튼 문구',
        interest: '문의 양식에 표시할 관심 과정',
      },
    ],
    ['콘텐츠 표시 설정', { blocks: '표시 및 제목' }],
  ],
  posts: [
    [
      '블로그 글',
      {
        title: '글 제목',
        tag: '분류',
        url: '원문 주소 (https://)',
        image: '대표 사진',
        desc: '소개 글',
      },
    ],
  ],
  videos: [['유튜브 영상', { title: '영상 제목', url: '유튜브 영상 주소' }]],
  slides: [
    [
      '첫 화면',
      {
        image: '배경 사진',
        tag: '작은 제목',
        title: '제목 첫 줄',
        second: '제목 둘째 줄',
        desc: '소개 문구',
        button: '버튼 문구',
        link: destinations,
      },
    ],
  ],
  home: [
    [
      '활동 수치',
      {
        members: '함께하는 회원 (여 명)',
        training: '월 무료 트레이닝 (회 이상)',
        regular: '월 정기 트레이닝 (회)',
        trips: '연간 투어와 MT (회 이상)',
      },
    ],
    [
      '브랜드 소개',
      {
        reasonImage: '선택 이유 옆 사진',
        storyImage: '소개 본문 사진',
        storyTitle: '소개 제목',
        story: '소개 본문',
      },
    ],
    [
      '하단 문의 안내',
      { footerImage: '문의 배경 사진', footerTitle: '안내 제목', footerDesc: '안내 문구' },
    ],
  ],
  services: [
    ['서비스 카드', { image: '서비스 사진', title: '서비스명', tag: '영문 제목', link: destinations }],
  ],
  covers: [['페이지별 배경 사진', pages]],
  highlights: [['선택 이유', { title: '이유', desc: '설명' }]],
  testimonials: [['수강 후기', { title: '제목', desc: '후기 내용', image: '후기 사진' }]],
  questions: [['자주 묻는 질문', { title: '질문', desc: '답변' }]],
  courses: [
    [
      '기본 정보',
      {
        title: '과정명',
        type: ['프리다이빙', '스쿠버다이빙'],
        level: '단계',
        depth: '최대 수심',
        price: '1인 등록 (원)',
        group: '2인 이상 1인당 (원)',
        popular: '홈 인기 과정에 표시 (목록 순서로 최대 3개)',
        image: '대표 사진',
        desc: '한 줄 소개',
      },
    ],
    [
      '교육 상세',
      {
        target: '추천 대상',
        condition: '참가 조건',
        plan: '교육 순서',
        sessions: '회차별 일정',
        place: '수업 장소',
        coach: '담당 강사',
      },
    ],
  ],
  tours: [
    [
      '여행 정보',
      {
        title: '지역·투어명',
        status: statusList,
        startDate: '출발일',
        endDate: '귀국일',
        date: '날짜 미정 시 안내 문구',
        calendar: '사이트 캘린더에 자동 표시',
        desc: '한 줄 소개·해양 생물',
        image: '대표 사진',
        poster: '포스터 (세로 4:5, 모집 중일 때 목록에 표시)',
        gallery: '상세 사진',
      },
    ],
    [
      '참가 및 비용',
      {
        cost: '참가비 (원 또는 통화 포함)',
        guides: '인솔 강사 수',
        capacity: '정원',
        booked: '현재 참가 인원',
        condition: '참가 자격',
        includes: '포함 사항',
        excludes: '불포함 사항',
      },
    ],
    [
      '세부 일정',
      { plan: '일자별 일정', stay: '숙소', flight: '항공편', packing: '준비물', insurance: '보험 안내' },
    ],
  ],
  instructors: [
    [
      '강사 프로필',
      {
        image: '강사 사진',
        title: '이름',
        role: '직책',
        free: '프리다이빙 교육',
        safety: '안전·심판',
        scuba: '스쿠버·응급처치',
        sea: '바다·여행',
        channel: '채널',
      },
    ],
  ],
  notices: [['공지 작성', { title: '공지 제목', date: '게시 날짜', desc: '공지 내용' }]],
  events: [
    [
      '일정 등록',
      {
        type: calendarTypes,
        title: '일정 제목',
        date: '시작 날짜',
        endDate: '종료 날짜 (하루 일정은 생략)',
        from: '시작 시간',
        until: '종료 시간',
        repeat: '매주 반복',
      },
    ],
  ],
  photos: [['갤러리 사진', { group: ['바다', '풀장'], title: '사진 설명', image: '사진 선택' }]],
  settings: [
    [
      '문의 및 외부 링크',
      {
        kakao: '카카오톡 1:1 채팅 URL',
        article: '대표 인터뷰 원문 URL',
        store: '스마트스토어 URL',
        phone: '대표 전화',
        email: '이메일',
        marine: '수상레저사업 등록번호',
        sales: '통신판매업 신고번호',
      },
    ],
    [
      '회원 및 촬영',
      { membership: '회원 조건·입장료', shoot: '촬영 가격(VAT 포함)·결과물 수량·전달 기간' },
    ],
    [
      'Google 캘린더',
      Object.fromEntries(calendarTypes.map((t, i) => ['cal' + i, t + ' · 공개 캘린더 ID'])),
    ],
  ],
}
export const defaults = (tab, date = today()) =>
  ({
    events: { date, type: calendarTypes[0], repeat: 1 },
    tours: {
      status: statusList[1],
      calendar: true,
      booked: 0,
      insurance: '참가자 전원의 다이빙 보험 가입 여부를 확인합니다.',
    },
    notices: { date },
    courses: { type: '프리다이빙' },
    photos: { group: '바다' },
    slides: { button: '교육 과정 보기', link: 'courses' },
    services: { link: 'courses' },
  })[tab] || {}
export const numberField = (tab, k) =>
  (tab !== 'covers' &&
    ['price', 'capacity', 'booked', 'guides', 'members', 'training', 'regular', 'trips'].includes(k)) ||
  (k === 'group' && tab === 'courses')
export const checkField = (k) => ['calendar', 'popular'].includes(k)
export const dateField = (tab, k) =>
  ['startDate', 'endDate'].includes(k) || (k === 'date' && tab !== 'tours')
export const picture = (tab, k) =>
  tab === 'covers' || ['image', 'poster', 'gallery', 'footerImage', 'storyImage', 'reasonImage'].includes(k)
export function prepareEntry(tab, x) {
  const item = { ...x }
  if (tab === 'events') {
    const times = (x.time || '').match(/\d{1,2}:\d{2}/g)
    if (times?.length === 2) {
      item.from = times[0].padStart(5, '0')
      item.until = times[1].padStart(5, '0')
    } else if (x.time) item.legacyTime = x.time
  }
  if (tab === 'tours' && x.startDate) item.date = ''
  return item
}
export function formatTrip(start, end) {
  return (
    start.replaceAll('-', '.') +
    (!end || start === end
      ? ''
      : ' – ' + (end.slice(0, 4) === start.slice(0, 4) ? end.slice(5) : end).replaceAll('-', '.'))
  )
}
export function validateEntry(tab, item, batch) {
  if (tab === 'community') {
    if (item.benefits.some((b) => !b.title.trim() || !b.desc.trim()))
      return '혜택 이름과 설명을 입력하거나 빈 항목을 삭제하세요.'
    if (!item.benefitTitle?.trim() || !item.button?.trim() || !item.interest?.trim())
      return '혜택 제목, 상담 버튼 문구와 관심 과정을 작성해 주세요.'
    if (
      communityBlocks.some(
        ([name]) => item['show' + name] && !item[name.toLowerCase() + 'Title']?.trim(),
      )
    )
      return '표시할 콘텐츠의 제목을 입력하세요.'
  }
  if (tab === 'videos' && !youtubeId(item.url))
    return '유튜브 영상이나 쇼츠의 공유 주소를 입력해 주세요.'
  if (tab === 'posts') {
    try {
      if (new URL(item.url).protocol !== 'https:' || !/^https:\/\/[^\s]+$/i.test(item.url)) throw Error()
    } catch {
      return 'https://로 시작하는 원문 주소를 입력해 주세요.'
    }
    if (!item.image) return '블로그 대표 사진을 선택하세요.'
  }
  if (tab === 'events') {
    if (item.endDate && item.endDate < item.date) return '종료 날짜를 시작 날짜 이후로 지정하세요.'
    if (!!item.from !== !!item.until) return '시작과 종료 시간을 모두 입력하거나 종일로 설정하세요.'
    if (item.from && item.until <= item.from) return '종료 시간은 시작 시간보다 늦어야 합니다.'
  }
  if (tab === 'tours') {
    if (item.endDate && (!item.startDate || item.endDate < item.startDate))
      return '출발일과 귀국일 순서를 확인하세요.'
    if (+item.capacity > 0 && +item.booked > +item.capacity)
      return '현재 참가 인원은 정원을 넘을 수 없습니다.'
  }
  if (tab === 'photos' && !(batch ? item.batch?.length : item.image))
    return '갤러리에 올릴 사진을 선택하세요.'
  if (['slides', 'services', 'tours', 'courses'].includes(tab) && !item.image)
    return '사진을 선택하세요. 보관함에서 기본 사진도 고를 수 있습니다.'
  if (
    Object.hasOwn(item, 'title') &&
    !item.title?.trim() &&
    tab !== 'events' &&
    !(tab === 'photos' && batch)
  )
    return '제목을 입력하세요.'
  if (
    tab === 'settings' &&
    ['kakao', 'article', 'store'].some((k) => item[k] && !/^https:\/\/[^\s]+$/.test(item[k]))
  )
    return '링크는 https://로 시작해야 합니다.'
  return ''
}
export function entries(tab, item, batch) {
  const x = { ...item }
  for (const key of Object.keys(x)) {
    if (typeof x[key] === 'string') x[key] = x[key].trim()
    if (numberField(tab, key) && x[key] !== '') x[key] = Number(x[key])
  }
  if (batch)
    return x.batch.map((image, i) => ({
      id: crypto.randomUUID(),
      group: x.group,
      title: (x.title || x.group + ' 사진') + (x.batch.length > 1 ? ' ' + (i + 1) : ''),
      image,
    }))
  if (tab === 'events') {
    x.title = x.title || x.type
    x.time = x.from ? x.from + '–' + x.until : x.legacyTime || ''
    const count = Number(x.repeat) || 1
    for (const k of ['repeat', 'from', 'until', 'legacyTime']) delete x[k]
    return expandWeekly(x, count)
  }
  if (tab === 'tours') {
    if (x.startDate) x.date = formatTrip(x.startDate, x.endDate)
    if (/^\d+$/.test(x.cost || '')) x.cost = Number(x.cost).toLocaleString('ko-KR') + '원'
  }
  return [x]
}

export function formDataFor(tab, data) {
  if (tab !== 'community') return data[tab]
  return { ...data.community, image: data.covers.community, membership: data.settings.membership }
}

// Preview and save share the same merge, including fields that have more than one editor.
export function editedSite(data, tab, id, values) {
  if (tab === 'community') {
    const { image, membership, ...community } = values[0]
    return {
      ...data,
      community,
      covers: { ...data.covers, community: image },
      settings: { ...data.settings, membership },
    }
  }
  if (singleTabs.includes(tab)) return { ...data, [tab]: values[0] }
  const items = data[tab]
  const next = items.some((x) => x.id === id)
    ? items.flatMap((x) => (x.id === id ? values : [x]))
    : [...values, ...items]
  return { ...data, [tab]: next }
}
