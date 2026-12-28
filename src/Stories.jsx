import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Play, ExternalLink, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Banner, Section, Rows, Tabs, Dialog, useSite, Actions, ContactButton } from './ui'
import { statusList, cancel, media, safeLink, youtube, blog } from './data'

function quota(t) {
  const known = Number(t.capacity) > 0 && String(t.booked ?? '') !== ''
  return [
    known
      ? '정원 ' +
        t.capacity +
        '명 · 현원 ' +
        t.booked +
        '명 · 잔여 ' +
        Math.max(0, t.capacity - t.booked) +
        '석'
      : t.capacity
        ? '정원 ' + t.capacity + '명'
        : '',
    t.guides ? '인솔 강사 ' + t.guides + '명' : '',
  ]
    .filter(Boolean)
    .join(' / ')
}
export function TourGrid({ tours }) {
  return (
    <div className="grid">
      {tours.map((t) => (
        <Link className="card" to={'/tours/' + t.id} key={t.id}>
          <div className="photo">
            <img loading="lazy" src={media(t.image)} alt="" />
            <span className="badge">{t.status}</span>
          </div>
          <div className="cardin">
            <h3>
              {t.title}
              <ArrowUpRight />
            </h3>
            <p>{t.desc}</p>
            {t.date && (
              <p className="trip-date">
                <CalendarDays size={16} />
                {t.date}
              </p>
            )}
            {quota(t) && <p>{quota(t)}</p>}
            {Number(t.capacity) > 0 && String(t.booked ?? '') !== '' && (
              <progress value={+t.booked} max={+t.capacity} aria-label="투어 예약 인원" />
            )}
            {t.cost && <b className="trip-price">{t.cost}</b>}
          </div>
        </Link>
      ))}
    </div>
  )
}
export function Tours() {
  const [status, set] = useState('전체'),
    { tours } = useSite()
  const items = status === '전체' ? tours : tours.filter((t) => t.status === status)
  return (
    <>
      <Banner
        label="DIVE TOURS"
        title="다이빙 투어"
        image="manta"
        desc="바다를 좋아하는 동료들과 떠나는 국내외 여행."
      />
      <Section>
        <Tabs options={['전체', ...statusList]} current={status} change={set} />
        {items.length ? (
          <TourGrid tours={items} />
        ) : (
          <aside>
            현재 {status} 투어가 없습니다. 다음 여행 일정을 문의해 보세요.
            <Actions interest="다이빙 투어" />
          </aside>
        )}
      </Section>
      <Section title="다녀온 바다" tag="TRAVEL LOG" tone="pale">
        <p>필리핀 보홀 · 이집트 다합 · 괌 · 태국 꼬리뻬 · 인도네시아 길리</p>
        <Gallery group="바다" />
      </Section>
    </>
  )
}
export function Tour() {
  const { id } = useParams(),
    { tours } = useSite(),
    t = tours.find((t) => t.id === id)
  if (!t) return <Section title="투어를 찾을 수 없습니다" to="/tours" />
  const past = t.status === '지난 투어',
    canApply = t.status === '모집 중' && (!Number(t.capacity) || Number(t.booked) < Number(t.capacity))
  return (
    <>
      <Banner label={t.status} title={t.title} image={t.image} desc={t.desc} />
      <Section title={past ? '여행 기록' : '투어 안내'} to="/tours" link="투어 목록">
        {past && !t.plan && !t.date && !t.cost && !t.condition && !t.includes && !t.stay ? (
          <p>{t.desc} · 원스 다이브와 함께 다녀온 바다입니다.</p>
        ) : (
          <>
            <h3>{t.plan ? '일자별 일정' : '4박 5일 기본 일정 예시'}</h3>
            <p className="pre">
              {t.plan || '1일차 도착과 휴식 → 2~3일차 낮 다이빙 → 4일차 현지 관광 → 5일차 귀국'}
            </p>
            <Rows
              rows={Object.entries({
                '출발 일정': t.date,
                인원: quota(t),
                '참가 비용': t.cost,
                '참가 자격': t.condition,
                포함: t.includes,
                불포함: t.excludes,
                숙소: t.stay,
                항공편: t.flight,
                준비물: t.packing,
                '보험 안내': t.insurance,
              }).map(([k, v]) => [k, v || '개별 문의'])}
            />
          </>
        )}
        {!past && (
          <aside>
            <h3>투어 취소 규정</h3>
            <p>{cancel}</p>
          </aside>
        )}
        {canApply ? (
          <Link className="btn primary" to={'/contact?tour=' + id + '#form'}>
            투어 신청하기 <ArrowUpRight />
          </Link>
        ) : (
          <Actions interest={t.title + ' 투어 문의'} />
        )}
      </Section>
      {t.gallery?.length > 0 && (
        <Section title="투어 사진" tone="pale">
          <Gallery items={t.gallery.map((image, i) => ({ image, title: t.title + ' ' + (i + 1) }))} />
        </Section>
      )}
    </>
  )
}
export function Gallery({ group, items }) {
  const { photos } = useSite(),
    [index, set] = useState(-1)
  const list = items || photos.filter((p) => p.group === group)
  const selected = list[index]
  const go = (n) => set((index + n + list.length) % list.length)
  useEffect(() => {
    if (!selected) return
    function keys(e) {
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [index, list.length, selected])
  return list.length ? (
    <div className="grid gallery">
      {list.map((p, i) => (
        <button className="photo" key={p.id || i} onClick={() => set(i)}>
          <img src={media(p.image)} loading="lazy" alt={p.title} />
          <span>{p.title}</span>
        </button>
      ))}
      {selected && (
        <Dialog close={() => set(-1)}>
          <img className="zoom" src={media(selected.image)} alt={selected.title} />
          <div className="flex">
            <button onClick={() => go(-1)} aria-label="이전 사진">
              <ChevronLeft />
            </button>
            <p>
              {selected.title} · {index + 1} / {list.length}
            </p>
            <button onClick={() => go(1)} aria-label="다음 사진">
              <ChevronRight />
            </button>
          </div>
        </Dialog>
      )}
    </div>
  ) : (
    <p>아직 등록된 사진이 없습니다.</p>
  )
}
const videos = [
  ['tcLUvNjjYyM', '7일 만에 만난 갈라파고스의 거북이들'],
  ['lB01uO1_xeI', '7박 8일 갈라파고스 리브어보드 후기'],
  ['gKEcBcsxvug', '말레이시아 현지인들의 휴양지를 찾아서'],
]
function Videos() {
  const [items, set] = useState(videos)
  useEffect(() => {
    fetch('/api/videos')
      .then((r) => r.json())
      .then((v) => {
        if (v.length) set(v)
      })
      .catch(() => {})
  }, [])
  return (
    <div className="grid">
      {items.map(([id, name]) => (
        <a
          className="card"
          href={'https://www.youtube.com/watch?v=' + id}
          key={id}
          target="_blank"
          rel="noreferrer"
        >
          <div className="photo">
            <img loading="lazy" src={'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'} alt="" />
            <Play fill="white" />
          </div>
          <div className="cardin">
            <h3>{name}</h3>
          </div>
        </a>
      ))}
    </div>
  )
}
export function Journal() {
  const { testimonials } = useSite()
  const [tab, set] = useState('수강생 후기')
  return (
    <Section tone="pale" title="후기와 사진" tag="DIVE LOG">
      <Tabs options={['수강생 후기', '투어 사진', '유튜브']} current={tab} change={set} />
      {tab === '수강생 후기' ? (
        <div className="grid quotes">
          {!testimonials.length && <p>아직 등록된 후기가 없습니다.</p>}
          {testimonials.map(({ title: q, desc: a, image: img, id }) => (
            <article key={id} className="card">
              <div className="photo">
                <img loading="lazy" src={media(img)} alt="" />
              </div>
              <div className="cardin">
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            </article>
          ))}
        </div>
      ) : tab === '유튜브' ? (
        <Videos />
      ) : (
        <Gallery group="바다" />
      )}
    </Section>
  )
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
]
export function Stories() {
  return (
    <>
      <Section title="프리다이빙 이야기" tag="BLOG">
        <div className="grid">
          {posts.map(([tag, title, desc, img, id]) => (
            <a key={id} className="card" href={blog + '/' + id} target="_blank" rel="noreferrer">
              <div className="photo">
                <img src={media(img)} alt="" loading="lazy" />
                <span className="badge">{tag}</span>
              </div>
              <div className="cardin">
                <h3>
                  {title} <ExternalLink size={18} />
                </h3>
                <p>{desc}</p>
              </div>
            </a>
          ))}
        </div>
      </Section>
      <Section title="원먼스 최신 영상" tag="YOUTUBE">
        <Videos />
        <p>
          <a className="textlink" href={youtube}>
            채널에서 더 보기 ↗
          </a>
        </p>
      </Section>
    </>
  )
}
export function Service({ gear }) {
  const [tab, set] = useState('풀장'),
    { settings } = useSite()
  return gear ? (
    <>
      <Banner image="gear" title="장비 큐레이션" label="EQUIPMENT" />
      <Section title="처음 장비를 고르는 순서">
        <p>꼭 필요한 장비만 권하고, 저희에게 사지 않으셔도 합리적인 구매처를 알려드립니다.</p>
        <div className="grid four">
          {['마스크·스노클', '슈트', '핀', '웨이트'].map((v, i) => (
            <a
              className="box"
              key={v}
              target="_blank"
              rel="noreferrer"
              href={
                (safeLink(settings.store) || 'https://smartstore.naver.com/onemonth1212').replace(
                  /\/$/,
                  '',
                ) +
                '/search?q=' +
                encodeURIComponent(v.split('·')[0])
              }
            >
              <span className="eyebrow">0{i + 1}</span>
              <h3>{v}</h3>
              <p>
                {
                  [
                    '얼굴에 편안하게 밀착되는지 확인해요.',
                    '수온과 활동 범위에 맞춰 두께를 골라요.',
                    '발에 맞는 풋포켓과 편안한 강도를 찾아요.',
                    '강사와 부력을 점검하고 무게를 정해요.',
                  ][i]
                }
              </p>
              <span className="textlink">스마트스토어 ↗</span>
            </a>
          ))}
        </div>
        <div className="actions">
          <ContactButton params="?interest=장비%20상담">장비 상담하기</ContactButton>
        </div>
      </Section>
    </>
  ) : (
    <>
      <Banner image="camera" label="UNDERWATER PHOTOGRAPHY" title="촬영·편집" />
      <Section title="물속에서의 나를 기록해 보세요">
        <p>
          기초 교육 중에는 사진과 영상을 촬영하고 보정본도 제공합니다. 촬영에 집중하고 싶은 분은 별도
          유료 세션을 신청해 주세요.
        </p>
        <Tabs options={['풀장', '바다']} current={tab} change={set} />
        <Gallery group={tab} />
        <aside>
          <h3>사진·영상 촬영 세션</h3>
          <p>{settings.shoot}</p>
        </aside>
        <Actions interest="촬영·편집" />
      </Section>
    </>
  )
}
