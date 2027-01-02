import React, { useState, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Play, ExternalLink, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Banner, Section, Rows, Tabs, Dialog, useSite, usePreview, Actions, ContactButton } from './ui'
import { statusList, cancel, media, safeLink, youtube } from './data'
import { youtubeId } from './content'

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
        <Link className="card" data-entry={t.id} to={'/tours/' + t.id} key={t.id}>
          <div className={'photo' + (t.status === '모집 중' ? ' poster' : '')}>
            <img
              loading="lazy"
              src={media((t.status === '모집 중' && t.poster) || t.image)}
              alt={t.status === '모집 중' && t.poster ? t.title + ' 포스터' : ''}
            />
            {t.status !== '모집 중' && <span className="badge">{t.status}</span>}
          </div>
          <div className="cardin">
            {t.status === '모집 중' && <span className="open-badge">{t.status}</span>}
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
        desc={
          <>
            바다를 좋아하는 동료들과 떠나는 국내외 여행.
            <br />
            모든 투어는 항공료가 저렴한 날을 고려해 선정하였습니다.
          </>
        }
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
        <p>보홀 · 세부 · 다합 · 괌 · 꼬리뻬 · 길리 · 랑카위 · 팡코르 아일랜드 · 갈라파고스 · 미얀마 · 제주도 · 울릉도 · 인도 · 코론 · 엘니도</p>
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
      <Section id="tour-info" title={past ? '여행 기록' : '투어 안내'} to="/tours" link="투어 목록">
        {t.poster && !t.gallery?.includes(t.poster) && (
          <img className="tour-poster" src={media(t.poster)} alt={t.title + ' 포스터'} />
        )}
        {past && !t.plan && !t.date && !t.cost && !t.condition && !t.includes && !t.stay ? (
          <p>{t.desc} · 원스 다이브와 함께 다녀온 바다입니다.</p>
        ) : (
          <>
            <h3>일자별 일정</h3>
            <p className="pre">
              {t.plan || '자세한 일정은 준비 중입니다. 정해지는 대로 이곳에 안내해 드리겠습니다.'}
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
        <Section id="tour-gallery" title="투어 사진" tone="pale">
          <Gallery items={t.gallery.map((image, i) => ({ image, title: t.title + ' ' + (i + 1) }))} />
        </Section>
      )}
    </>
  )
}
function Slider({ count, children }) {
  const track = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  function measure() {
    const el = track.current
    if (!el) return
    const start = el.scrollLeft < 8
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }))
  }
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [count])
  const move = (n) =>
    track.current.scrollBy({ left: n * track.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <>
      <div className="slides" ref={track} onScroll={measure} onLoadCapture={measure}>
        {children}
      </div>
      <div className="slide-nav">
        <p>옆으로 넘겨 보세요 · 총 {count}장</p>
        <button onClick={() => move(-1)} disabled={edge.start} aria-label="이전 사진 보기">
          <ChevronLeft />
        </button>
        <button onClick={() => move(1)} disabled={edge.end} aria-label="다음 사진 보기">
          <ChevronRight />
        </button>
      </div>
    </>
  )
}
export function Gallery({ group, items, slide }) {
  const { photos } = useSite(),
    [index, set] = useState(-1),
    touch = useRef(null)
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
  const thumbs = list.map((p, i) => (
    <button
      className={slide ? 'slide' : 'photo'}
      data-entry={p.id}
      key={p.id || i}
      onClick={() => set(i)}
    >
      <img src={media(p.image)} loading="lazy" alt={p.title} />
      {!slide && <span>{p.title}</span>}
    </button>
  ))
  return list.length ? (
    <div className={slide ? 'gallery' : 'grid gallery'}>
      {slide ? (
        <Slider key={list[0].id + '-' + list.length} count={list.length}>
          {thumbs}
        </Slider>
      ) : (
        thumbs
      )}
      {selected && (
        <Dialog close={() => set(-1)}>
          <img
            className="zoom"
            src={media(selected.image)}
            alt={selected.title}
            onTouchStart={(e) => {
              touch.current = e.touches.length === 1 ? e.touches[0].clientX : null
            }}
            onTouchEnd={(e) => {
              if (touch.current === null) return
              const gap = e.changedTouches[0].clientX - touch.current
              touch.current = null
              if (Math.abs(gap) > 45) go(gap > 0 ? -1 : 1)
            }}
          />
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
  ['gKEcBcsxvug', '한국인은 거의 모르는 말레이시아 섬, 가보니 텅 비어 있었습니다 | 팡코르섬'],
  ['d-tj_jtPT4U', '대회 중 선수가 의식을 잃었습니다… 세이프티로 투입된 날 말레이시아(2)'],
  ['xnBd-CM4O9I', '소식가가 비즈니스석 타면 본전 뽑을 수 있을까? 19시간 동안 공짜 5끼 | 길리(마지막)'],
]
function Videos() {
  const { videos: manual } = useSite()
  const [latest, set] = useState(videos)
  const items = manual.length ? manual.map((v) => [youtubeId(v.url), v.title, v.id]) : latest
  useEffect(() => {
    if (manual.length) return
    fetch('/api/videos')
      .then((r) => r.json())
      .then((v) => {
        if (v.length) set(v)
      })
      .catch(() => {})
  }, [manual.length])
  return (
    <div className="grid">
      {items.map(([id, name, entry]) => (
        <a
          className="card"
          href={'https://www.youtube.com/watch?v=' + id}
          key={entry || id}
          data-entry={entry}
          target="_blank"
          rel="noreferrer"
        >
          <div className="photo">
            {id ? (
              <img loading="lazy" src={'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'} alt="" />
            ) : (
              <img alt="" src={media('hero')} />
            )}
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
export function Journal({ title = '후기와 사진', showVideos = true }) {
  const { testimonials } = useSite()
  const [selected, set] = useState(usePreview().journal || '수강생 후기')
  const tab = !showVideos && selected === '유튜브' ? '수강생 후기' : selected
  return (
    <Section id="journal" tone="pale" title={title} tag="DIVE LOG">
      <Tabs
        options={showVideos ? ['수강생 후기', '투어 사진', '유튜브'] : ['수강생 후기', '투어 사진']}
        current={tab}
        change={set}
      />
      {tab === '수강생 후기' ? (
        <div className="grid quotes">
          {!testimonials.length && <p>아직 등록된 후기가 없습니다.</p>}
          {testimonials.map(({ title: q, desc: a, image: img, id }) => (
            <article key={id} data-entry={id} className="card">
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
      ) : tab === '유튜브' && showVideos ? (
        <Videos />
      ) : (
        <Gallery group="바다" />
      )}
    </Section>
  )
}
export function Stories() {
  const { posts, community: c } = useSite()
  return (
    <>
      {c.showPosts && posts.length > 0 && (
        <Section id="posts" title={c.postsTitle} tag="BLOG">
          <div className="grid">
            {posts.map(({ tag, title, desc, image: img, id, url }) => (
              <a
                key={id}
                data-entry={id}
                className="card"
                href={safeLink(url) || undefined}
                target="_blank"
                rel="noreferrer"
              >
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
      )}
      {c.showVideos && (
        <Section id="videos" title={c.videosTitle} tag="YOUTUBE">
          <Videos />
          <p>
            <a className="textlink" href={youtube}>
              채널에서 더 보기 ↗
            </a>
          </p>
        </Section>
      )}
    </>
  )
}
const films = [['nXaDFXCy31Y', '라이센스 취득 메이킹 필름 촬영 및 제작']]
export function Service({ gear }) {
  const [tab, set] = useState(usePreview().photo || '풀장'),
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
        <Gallery key={tab} group={tab} slide />
        <aside>
          <h3>사진·영상 촬영 세션</h3>
          <p>{settings.shoot}</p>
        </aside>
        <Actions interest="촬영·편집" />
      </Section>
      <Section id="films" title="영상 제작" tag="MAKING FILM" tone="pale">
        <div className="films">
          {films.map(([id, name]) => (
            <a
              className="card"
              key={id}
              href={'https://www.youtube.com/watch?v=' + id}
              target="_blank"
              rel="noreferrer"
            >
              <div className="photo">
                <img loading="lazy" src={'https://i.ytimg.com/vi/' + id + '/hq720.jpg'} alt="" />
                <Play fill="white" />
              </div>
              <div className="cardin">
                <h3>{name}</h3>
              </div>
            </a>
          ))}
        </div>
      </Section>
    </>
  )
}
