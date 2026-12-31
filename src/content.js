import { initial, faqs, reviews, reasons, blog } from './data.js'
export const photoNames = {
  shoal: '은빛 물고기와 프리다이버',
  depth: '수심 훈련',
  lesson: '강습 현장',
  glide: '풀장 수평 잠영',
  escape: '보트 위의 두 다이버',
  coral: '산호초 다이빙',
  island: '녹도 해안',
  whale: '고래상어',
  dolphins: '돌고래',
  sail: '리브어보드',
  cove: '열대 해변',
  lens: '수중 포토그래퍼',
  mask: '프리다이빙 장비',
  hero: '빛을 따라 하강하는 다이버',
  pool: '풀장 레슨',
  boat: '시밀란',
  camera: '수중 카메라',
  gear: '핀과 마스크',
  manta: '만타가오리',
  scuba: '스쿠버다이버',
  crew: '투어 단체 사진',
  brand: '원스 다이브',
  buddies: '버디와 함께',
  circle: '원스 다이브 단체',
  deep: '딥풀',
  line: '프리다이빙 라인',
  ray: '만타와 함께',
  levelone: '산호 위 프리다이버',
  leveltwo: '햇살 아래 상승',
  levelthree: '로프를 따라 하강',
  levelfour: '깊은 바다 하강',
  survival: '수영장 평영',
  firstaid: '구명환',
  openwater: '스쿠버 두 사람',
  advanced: '노란 물고기와 스쿠버',
  rescue: '산소통을 멘 다이버',
  divemaster: '물고기 떼 속 스쿠버',
  afterlicense: '얕은 바다 프리다이버',
  halfwater: '섬과 바닷속',
  bannertraining: '빛 아래 프리다이버',
  bannercalendar: '산호 절벽',
  bannergear: '배에 걸린 핀',
  bannercontact: '물고기 떼와 다이버',
  bannercourses: '거꾸로 하강하는 다이버',
  bannertours: '바닷속 동굴',
  tourboat: '엘니도 투어 배',
  tourmanado: '거북이와 프리다이버',
  tourgili: '길리 물고기 떼',
  tourulleung: '울릉도 자리돔 떼',
  postersimilan: '시밀란 포스터',
  postermanado: '마나도 포스터',
  postergili: '길리 포스터',
  postergreen: '녹도 포스터',
  posterdahab: '다합·마르사알람 포스터',
  postercoron: '코론 포스터',
  posterrota: '로타 포스터',
  postermaldives: '몰디브 포스터',
  tourdahab: '다합 산호',
  tourcoron: '코론 호수 전경',
  tourrota: '산호 절벽과 바다거북',
  tourmaldives: '몰디브 바다 위 배',
  tripbohol: '보홀',
  tripcebu: '세부',
  tripdahab: '다합 블루홀',
  tripguam: '괌',
  triplipe: '꼬리뻬',
  tripgili: '길리',
  triplangkawi: '랑카위',
  trippangkor: '팡코르 아일랜드',
  tripgalapagos: '갈라파고스',
  tripmyanmar: '미얀마',
  tripjeju: '제주도',
  tripulleung: '울릉도',
  tripindia: '인도',
  tripcoron: '코론',
  tripelnido: '엘니도',
}
export const pages = {
  courses: '교육',
  tours: '투어',
  about: '소개',
  instructors: '강사',
  community: '커뮤니티',
  calendar: '캘린더',
  photo: '촬영·편집',
  gear: '장비 큐레이션',
  contact: '문의',
  training: '훈련일지',
}
export const destinations = { ...pages, scuba: '스쿠버 교육' }
export const targetPage = (key) =>
  key === 'scuba' ? '/courses?type=scuba' : '/' + (Object.hasOwn(pages, key) ? key : 'courses')
const slides = [
  [
    'first',
    'shoal',
    'FREEDIVING & SCUBA',
    '안전하게 배우고,',
    '함께 바다로',
    '체계적인 커리큘럼을 바탕으로 안전하고 책임감 있는 교육 서비스를 제공합니다.',
    '교육 과정 보기',
    'courses',
  ],
  [
    'sea',
    'dolphins',
    'OCEAN TRAVEL',
    '새로운 바다를,',
    '함께 만나요',
    '시밀란의 리브어보드부터 이시가키의 만타까지, 원먼스와 떠나는 다이빙 여행.',
    '투어 둘러보기',
    'tours',
  ],
  [
    'reef',
    'coral',
    'PADI SCUBA DIVING',
    '첫 호흡부터,',
    '더 깊은 바다까지',
    '오픈 워터부터 다이브마스터까지, 단계별로 배우는 PADI 스쿠버다이빙.',
    '스쿠버 교육 보기',
    'scuba',
  ],
].map(([id, image, tag, title, second, desc, button, link]) => ({
  id,
  image,
  tag,
  title,
  second,
  desc,
  button,
  link,
}))
const services = [
  ['다이빙 교육', 'courses', 'glide', 'Diving Courses'],
  ['다이빙 투어', 'tours', 'sail', 'Dive Tours'],
  ['촬영·편집', 'photo', 'lens', 'Photography'],
  ['장비 큐레이션', 'gear', 'mask', 'Equipment'],
].map(([title, link, image, tag]) => ({ title, link, image, tag, id: link }))
const gallery = ['crew', 'ray', 'circle', 'deep', 'buddies', 'pool'].map((image, i) => ({
  image,
  id: 'base-' + image,
  title: photoNames[image],
  group: i < 3 ? '바다' : '풀장',
}))
const home = {
  members: 300,
  training: 10,
  regular: 1,
  trips: 10,
  reasonImage: 'depth',
  footerTitle: '수영이 서툴러도 괜찮습니다.',
  footerDesc: '지금 상태에 맞는 과정부터 알려드릴게요.',
  footerImage: 'hero',
  storyTitle: '자격증을 딴 뒤에도 함께 바다에 갈 동료',
  storyImage: 'crew',
  story:
    '여행 유튜버로 세계의 바다를 다니며 늘 아쉬웠던 것이 있습니다. 다이빙은 배우기도, 장비를 사기도, 투어를 찾기도 따로따로라 시작이 어렵다는 점입니다.\n\n원스 다이브는 교육부터 장비, 투어, 커뮤니티까지 한곳에서 이어지도록 만들었습니다. 자격증을 딴 뒤에도 함께 바다에 갈 동료가 되겠습니다.',
}
const posts = [
  [
    '투어 후기',
    '이시가키 프리다이빙 투어',
    '일본 이시가키의 바다와 현지에서 겪은 뜻밖의 에피소드를 만나보세요.',
    'manta',
    '224483812972',
  ],
  [
    '교육 정보',
    '자격증 따고 나서 뭐 하지?',
    '첫 자격을 취득한 다음, 어떤 훈련과 경험을 쌓으면 좋을지 소개합니다.',
    'lesson',
    '224520929996',
  ],
  [
    '장비',
    '내 장비 무엇부터 살까?',
    '첫 장비를 고르는 순서와 예산을 원먼스와 함께 정리해 봅니다.',
    'gear',
    '224520927179',
  ],
].map(([tag, title, desc, image, id]) => ({ tag, title, desc, image, id, url: blog + '/' + id }))
export const tokens = { 회원: 'members', 정기: 'regular', 무료: 'training', 투어: 'trips' }
export const communityText = (text, home) =>
  (text || '').replace(/\{(회원|정기|무료|투어)\}/g, (_, name) => home[tokens[name]])
export function youtubeId(address) {
  try {
    const u = new URL(address)
    if (u.protocol !== 'https:') return ''
    const parts = u.pathname.split('/')
    const id =
      u.hostname === 'youtu.be'
        ? parts[1]
        : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(u.hostname)
          ? u.pathname === '/watch'
            ? u.searchParams.get('v')
            : ['shorts', 'embed', 'live'].includes(parts[1])
              ? parts[2]
              : ''
          : ''
    return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : ''
  } catch {
    return ''
  }
}
const community = {
  title: '커뮤니티',
  desc: '수료 후에도 {회원}여 명의 동료와 함께 다이빙합니다.',
  benefitTitle: '회원 혜택',
  benefits: [
    ['정기 트레이닝', '월 {정기}회 · 무료'],
    ['무료 트레이닝', '월 {무료}회 이상 · 무료'],
    ['국내외 투어와 회원 MT', '연 {투어}회 이상 · 일정별 비용 안내'],
    ['커뮤니티', '{회원}여 명 활동'],
  ].map(([title, desc], i) => ({ id: 'b' + i, title, desc })),
  button: '상담 신청하기',
  interest: '회원 가입 및 트레이닝',
  noticesTitle: '공지사항',
  journalTitle: '후기와 사진',
  postsTitle: '프리다이빙 이야기',
  videosTitle: '원먼스 최신 영상',
  faqTitle: '자주 묻는 질문',
  showNotices: true,
  showJournal: true,
  showPosts: true,
  showVideos: true,
  showFaq: true,
}
const sections = {
  community,
  posts,
  videos: [],
  slides,
  services,
  home,
  highlights: reasons.map(([title, desc], i) => ({ id: 'h' + i, title, desc })),
  testimonials: reviews.map(([title, desc, image], i) => ({ id: 'r' + i, title, desc, image })),
  questions: faqs.map(([title, desc], i) => ({ id: 'q' + i, title, desc })),
  covers: {
    about: 'cove',
    instructors: 'hero',
    calendar: 'sail',
    contact: 'shoal',
    training: 'glide',
    community: 'escape',
    courses: 'hero',
    tours: 'manta',
    photo: 'lens',
    gear: 'mask',
  },
}
const newPhotos = {
  trial: 'lesson',
  one: 'glide',
  basic: 'depth',
  three: 'hero',
  four: 'shoal',
  open: 'coral',
  green: 'island',
  komodo: 'whale',
  manado: 'dolphins',
  master: 'sail',
}
// Migrate only the original template image names. Never replace a custom photo.
export function siteData(value = {}) {
  const data = { ...initial, ...sections, ...value }
  for (const k of ['settings', 'home', 'covers', 'community'])
    data[k] = { ...(initial[k] || sections[k]), ...value[k] }
  if (!value.visualVersion) {
    for (const k of ['tours', 'courses'])
      data[k] = data[k].map((x) => {
        const prior = initial[k].find((a) => a.id === x.id)
        return prior && prior.image === x.image && newPhotos[x.id] ? { ...x, image: newPhotos[x.id] } : x
      })
    data.photos = [...data.photos, ...gallery]
  }
  data.visualVersion = 1
  return data
}

export function featuredTours(tours) {
  const available = tours.filter((t) => t.status === '모집 중')
  return (
    available.length
      ? available
      : tours
          .filter((t) => t.status === '오픈 예정')
          .concat(tours.filter((t) => t.status === '지난 투어'))
  ).slice(0, 3)
}
