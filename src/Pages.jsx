import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Instagram, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { media, instagram, cancel, safeLink } from './data'
import { Section, Banner, ContactButton, Actions, FAQ, Rows, useSite, Business, Social, CTA } from './ui'
import { Stats, Reasons, Notices } from './Home'
import { Stories, Journal } from './Stories'
import { today } from './dates'
export function About() {
  const { settings } = useSite()
  return (
    <>
      <Banner label="ABOUT US" title="원스 다이브 이야기" />
      <Stats />
      <Section>
        <div className="duo">
          <img src={media('crew')} alt="보트에 모인 원스 다이브 팀" />
          <div>
            <h2>
              자격증을 딴 뒤에도
              <br />
              함께 바다에 갈 동료
            </h2>
            <p>
              여행 유튜버로 세계의 바다를 다니며 늘 아쉬웠던 것이 있습니다. 다이빙은 배우기도, 장비를
              사기도, 투어를 찾기도 따로따로라 시작이 어렵다는 점입니다.
            </p>
            <p>
              원스 다이브는 교육부터 장비, 투어, 커뮤니티까지 한곳에서 이어지도록 만들었습니다. 자격증을
              딴 뒤에도 함께 바다에 갈 동료가 되겠습니다.
            </p>
            <Link className="textlink" to="/instructors">
              강사 소개 ↗
            </Link>
          </div>
        </div>
      </Section>
      <Reasons />
      <Section title="원스 다이브의 안전 기준" tone="pale" tag="SAFETY">
        <Rows
          rows={[
            ['강사 자격', '전 강사 AIDA Safety 및 응급처치 자격 보유'],
            ['보험 가입', '전 강사 다이빙 보험 가입 완료 · 투어 참가자 전원의 보험 가입 여부 확인'],
            ['여행업 등록', '국내외여행업 제2026-000004호'],
            ['수상레저사업', settings.marine],
          ]}
        />
        <aside>
          <h3>더모스트타임즈 · 대표 인터뷰</h3>
          <p>
            2026년 5월 14일 | 교육과 장비, 여행을 한곳에서 시작할 수 있도록 원스 다이브를 만든 이야기
          </p>
          <a
            className="textlink"
            href={
              safeLink(settings.article) ||
              'https://search.naver.com/search.naver?query=' +
                encodeURIComponent('더모스트타임즈 정영훈 원먼스 다이빙 인터뷰')
            }
            target="_blank"
            rel="noreferrer"
          >
            {safeLink(settings.article) ? '기사 읽기' : '인터뷰 검색하기'} ↗
          </a>
        </aside>
      </Section>
      <CTA />
    </>
  )
}
export function Instructors() {
  const { instructors } = useSite()
  return (
    <>
      <Banner title="강사 소개" label="INSTRUCTORS" desc="목표와 속도에 맞는 강사를 직접 선택하세요." />
      {instructors.map((i) => (
        <Section key={i.id} title={i.title} tag={i.role}>
          <div className="duo profile">
            {i.image ? (
              <img src={media(i.image)} alt={i.title} />
            ) : (
              <div className="profile-art">
                <img src={media('brand')} alt="원스 다이브 활동 사진과 로고" />
                <img src={media('crew')} alt="다이빙 투어 현장" />
              </div>
            )}
            <Rows
              rows={[
                ['프리다이빙 교육', i.free],
                ['안전·심판', i.safety],
                ['스쿠버·응급처치', i.scuba],
                ['바다·여행', i.sea],
                ['채널', i.channel],
              ]}
            />
          </div>
          <Actions interest={i.title + ' 강사 수업'} />
        </Section>
      ))}
      <CTA />
    </>
  )
}
export function Community() {
  const { settings } = useSite()
  return (
    <>
      <Banner
        title="커뮤니티"
        label="COMMUNITY"
        image="crew"
        desc="수료 후에도 300여 명의 동료와 함께 다이빙합니다."
      />
      <Notices />
      <Section title="회원 혜택" tag="MEMBERSHIP">
        <Rows
          rows={[
            ['정기 트레이닝', '월 1회 · 무료'],
            ['무료 트레이닝', '월 10회 이상 · 무료'],
            ['국내외 투어와 회원 MT', '연 10회 이상 · 일정별 비용 안내'],
            ['커뮤니티', '300여 명 활동'],
          ]}
        />
        <p>{settings.membership}</p>
        <Actions interest="회원 가입 및 트레이닝" />
      </Section>
      <Journal />
      <Stories />
      <FAQ />
    </>
  )
}
export function Contact() {
  const [q] = useSearchParams(),
    { courses, tours, instructors, settings } = useSite()
  const tour = tours.find(
    (t) =>
      t.id === q.get('tour') &&
      t.status === '모집 중' &&
      (!Number(t.capacity) || +t.booked < +t.capacity),
  )
  const interest = (tour ? tour.title + ' 투어 신청' : q.get('interest') || '').slice(0, 100)
  const options = [
    ...new Set(
      [
        interest,
        ...courses.map((c) => c.title),
        '다이빙 투어',
        '촬영·편집',
        '장비 상담',
        '기타 문의',
      ].filter(Boolean),
    ),
  ]
  const [state, set] = useState('')
  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    data.name = data.name.trim()
    data.phone = data.phone.replace(/[- ]/g, '')
    if (!data.name || !/^\d{9,15}$/.test(data.phone)) return set('이름과 연락처를 다시 확인해 주세요.')
    if (!navigator.onLine) return set('인터넷 연결을 확인하고 다시 시도해 주세요.')
    set('pending')
    try {
      const { addInquiry } = await import('./db')
      await addInquiry({
        ...data,
        people: Number(data.people),
        consent: data.consent === 'on',
        tourConsent: data.tourConsent === 'on',
      })
      set('done')
    } catch {
      set('문의가 접수되지 않았습니다. 잠시 후 다시 시도하거나 인스타그램 DM을 이용해 주세요.')
    }
  }
  return (
    <>
      <Banner title="문의하기" label="CONTACT" desc="궁금한 과정과 편한 일정을 알려주세요." />
      <Section id="form">
        <div className="duo formwrap">
          <div>
            <span className="eyebrow">GET IN TOUCH</span>
            <h2>{tour ? '투어 신청' : '상담 신청'}</h2>
            <p>
              남겨주신 연락처로 안내해 드릴게요.
              <br />
              상담 후 일정을 확정합니다.
            </p>
            <div className="stack">
              {safeLink(settings.kakao) && <ContactButton />}
              <a className="btn outline" href={instagram} target="_blank" rel="noreferrer">
                <Instagram size={18} />
                인스타그램 DM <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          {state === 'done' ? (
            <aside role="status">
              <CheckCircle2 />
              <h3>문의가 접수되었습니다.</h3>
              <p>기재하신 연락처로 답변드리겠습니다.</p>
              <button className="textlink" onClick={() => set('')}>
                다른 문의 남기기
              </button>
            </aside>
          ) : (
            <form key={tour?.id || interest} className="form" onSubmit={submit}>
              <label>
                이름
                <input required name="name" maxLength="40" autoComplete="name" placeholder="성함" />
              </label>
              <label>
                연락처
                <input
                  required
                  type="tel"
                  name="phone"
                  maxLength="19"
                  autoComplete="tel"
                  placeholder="010-0000-0000"
                />
              </label>
              <label>
                관심 과정
                <select required name="interest" defaultValue={interest}>
                  {!interest && <option value="">선택해 주세요</option>}
                  {(tour ? [interest] : options).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                희망 날짜 (선택)
                <input type="date" min={today()} defaultValue={q.get('date') || ''} name="date" />
              </label>
              <label>
                인원
                <input type="number" required min="1" max="100" name="people" defaultValue="1" />
              </label>
              <label>
                수영 가능 여부
                <select required name="swim" defaultValue="">
                  <option value="">선택해 주세요</option>
                  <option>가능</option>
                  <option>불가능</option>
                  <option>물 적응 중</option>
                </select>
              </label>
              <label className="full">
                희망 강사 (선택)
                <select name="coach">
                  <option value="">강사 추천 받기</option>
                  {instructors.map((i) => (
                    <option key={i.id}>{i.title}</option>
                  ))}
                </select>
              </label>
              {tour && (
                <div className="full">
                  <h3>투어 취소 규정</h3>
                  <p>{cancel}</p>
                  <label className="check">
                    <input type="checkbox" name="tourConsent" required />
                    투어 취소 규정에 동의합니다. (필수)
                  </label>
                </div>
              )}
              <div className="full">
                <p>
                  상담을 위해 위 정보를 수집하며 상담 종료 후 30일 이내 파기합니다. 동의를 거부할 수
                  있으나 양식 접수는 어렵습니다.{' '}
                  <Link className="textlink" target="_blank" to="/privacy">
                    개인정보처리방침
                  </Link>
                </p>
                <label className="check">
                  <input name="consent" type="checkbox" required />
                  개인정보 수집·이용에 동의합니다. (필수)
                </label>
              </div>
              {state && state !== 'pending' && (
                <span className="full error" role="alert">
                  {state}
                </span>
              )}
              <button disabled={state === 'pending'} className="full btn primary">
                {state === 'pending' ? '보내는 중…' : tour ? '투어 신청 문의 보내기' : '문의 보내기'}
              </button>
            </form>
          )}
        </div>
      </Section>
      <FAQ />
    </>
  )
}
export function Policy({ privacy }) {
  return (
    <>
      <Banner title={privacy ? '개인정보처리방침' : '이용약관'} label="ONE’S DIVE" />
      <Section>
        <Rows
          rows={
            privacy
              ? [
                  [
                    '수집 및 목적',
                    '원먼스 다이빙&투어는 문의 응대와 일정 조율을 위해 이름, 연락처, 관심 과정, 인원, 수영 가능 여부, 동의 내역을 수집합니다. 희망 날짜 및 강사는 선택 항목입니다.',
                  ],
                  [
                    '보유 및 파기',
                    '상담 종료 후 30일 이내 전자 기록을 삭제합니다. 동의 거부 시 양식 접수는 제한되며 인스타그램을 이용할 수 있습니다.',
                  ],
                  [
                    '처리 및 보호',
                    'Google Firebase를 이용해 상담 정보를 저장합니다. 관리자 권한으로 접근을 제한하며, 법령에 따른 경우 외에 동의 없이 제3자에게 제공하지 않습니다. 외부 링크를 열면 해당 서비스의 정책이 적용됩니다.',
                  ],
                  [
                    '권리와 문의',
                    <a href={instagram} className="textlink">
                      열람·수정·삭제·동의 철회 요청은 원먼스 인스타그램 DM으로 보내주세요. 담당 정영훈 ↗
                    </a>,
                  ],
                ]
              : [
                  [
                    '서비스',
                    '원스 다이브는 다이빙 교육과 여행 정보를 제공하고 상담 요청을 접수합니다. 홈페이지에서 결제가 진행되지 않으며 접수만으로 예약이 확정되지 않습니다.',
                  ],
                  [
                    '교육',
                    '교육은 등록일로부터 1년 이내에 마치며 교육 4일 전까지 전액 환불됩니다. 표시된 교육비는 VAT 포함 금액입니다.',
                  ],
                  ['투어', cancel],
                  [
                    '문의',
                    '개별 일정과 비용, 취소 조건을 확인한 후 신청해 주세요. 관계 법령에 따른 권리는 보장됩니다.',
                  ],
                ]
          }
        />
        <Business />
      </Section>
    </>
  )
}
