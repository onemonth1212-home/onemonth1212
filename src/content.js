import { initial, faqs, reviews, reasons } from './data.js'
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
const sections = {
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
  for (const k of ['settings', 'home', 'covers'])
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
