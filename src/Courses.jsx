import React from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Section, Actions, useSite, Banner, Rows, Tabs, FAQ, ContactButton } from './ui'
import { won, aida, padi, guide, safety, media } from './data'

const columns = ['과정', '참가 조건', '숨참기', '수평 잠영', '수심']

function StandardTable({ agency, rows, children }) {
  const title = agency + ' 참가 조건과 수료 기준'
  return (
    <Section id={agency.toLowerCase()} title={title} tag="REQUIREMENTS" tone="pale standards">
      <div className="matrix">
        <table aria-label={title}>
          <thead>
            <tr>
              {columns.map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([course, ...values]) => (
              <tr key={course + values[0]}>
                <th scope="row">{course}</th>
                {values.map((value, i) => (
                  <td key={columns[i + 1]} data-label={columns[i + 1]}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {children}
    </Section>
  )
}

function Standards() {
  return (
    <>
      <StandardTable agency="AIDA" rows={aida}>
        <ul>
          <li>
            AIDA 1~3은 만 18세 이상이며 만 16~17세는 보호자 동의가 필요합니다. AIDA 4는 만 18세
            이상입니다.
          </li>
          <li>AIDA 2~4는 필기시험도 있습니다. 수심과 기록은 수료에 필요한 최소 기준입니다.</li>
        </ul>
        <a
          className="textlink"
          href="https://education.aidainternational.org/"
          target="_blank"
          rel="noreferrer"
        >
          AIDA 공식 교육 안내 ↗
        </a>
      </StandardTable>
      <StandardTable agency="PADI" rows={padi}>
        <ul>
          <li>
            베이직은 이론과 제한수역 실습으로 진행합니다. 프리다이버부터는 개방수역 실습이 포함됩니다.
          </li>
          <li>
            기본 수영 능력은 200m 수영 또는 마스크·핀·스노클을 착용한 300m 수영으로 확인합니다. 시간 제한
            없이 쉬지 않고 완주하면 됩니다.
          </li>
          <li>
            표의 수심은 콘스턴트 웨이트 종목의 최소 수료 기록입니다. 각 과정의 이론과 안전·구조 기술
            평가도 통과해야 합니다.
          </li>
          <li>
            다른 협회 자격은 강사가 지식과 기술을 평가해 인정 여부를 확인합니다. 마스터는 응급처치 교육과
            별도 연구 과제가 필요합니다.
          </li>
        </ul>
        <div className="standards-links">
          <a
            className="textlink"
            href="https://www.padi.com/ko/help/freediving-faq"
            target="_blank"
            rel="noreferrer"
          >
            PADI 공식 교육 안내 ↗
          </a>
          <a
            className="textlink"
            href="https://www.padi.com/us/en/blog/how-long-do-freedivers-hold-their-breath"
            target="_blank"
            rel="noreferrer"
          >
            PADI 과정별 수료 기록 (영문) ↗
          </a>
        </div>
      </StandardTable>
    </>
  )
}
function Guide() {
  return (
    <Section title="교육 안내사항" tag="BEFORE YOUR DIVE">
      <Rows rows={guide} />
      <aside>
        <h3>수업 전 안전 확인</h3>
        <ul>
          {safety.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </aside>
    </Section>
  )
}
export function Courses() {
  const { courses } = useSite(),
    [query, set] = useSearchParams(),
    scuba = query.get('type') === 'scuba',
    type = scuba ? '스쿠버다이빙' : '프리다이빙'
  const list = courses.filter((c) => c.type === type)
  return (
    <>
      <Banner
        title="다이빙 교육"
        label="COURSES"
        image={scuba ? 'scuba' : 'hero'}
        desc="처음 물에 들어가는 날부터 프로 다이버가 되기까지."
      />
      <Section>
        <Tabs
          options={['프리다이빙', '스쿠버다이빙']}
          current={type}
          change={(v) =>
            set(v === '스쿠버다이빙' ? { type: 'scuba' } : {}, { preventScrollReset: true })
          }
        />
        <h2>{type} 교육</h2>
        <p>
          {scuba
            ? 'PADI 과정으로 진행합니다. 교재비와 발급비는 PADI에 실비로 결제합니다.'
            : 'AIDA와 PADI 중 원하는 협회로 교육받고 자격증을 발급받을 수 있습니다.'}
        </p>
        {!scuba && (
          <div className="standards-links criteria-links">
            <Link className="textlink" to="#aida">
              AIDA 수료 기준 ↓
            </Link>
            <Link className="textlink" to="#padi">
              PADI 수료 기준 ↓
            </Link>
          </div>
        )}
        {!scuba && (
          <details className="recommend" open>
            <summary>나에게 맞는 과정 찾기</summary>
            {list
              .filter((c) => !['one', 'efr'].includes(c.id))
              .map((c) => (
                <Link to={c.id} key={c.id}>
                  <span>{c.target}</span>
                  <b>
                    {c.title}
                    {c.id === 'four' ? ' + EFR' : ''} ↗
                  </b>
                </Link>
              ))}
          </details>
        )}
        <h3>
          과정과 가격 <small>VAT 포함 기준</small>
        </h3>
        <div className="prices">
          {list.map((c) => (
            <Link to={c.id} key={c.id} data-entry={c.id}>
              <img src={media(c.image)} loading="lazy" alt="" />
              <div className="course-info">
                <small>
                  {c.level}
                  {c.depth && ' · 최대 수심 ' + c.depth}
                </small>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
              <div>
                <small>1인 등록</small>
                <b>{won(c.price)}</b>
              </div>
              <div>
                <small>2인 이상, 1인당</small>
                <b>{c.group ? won(c.group) : '별도 문의'}</b>
              </div>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
        <p>
          수영장 입장료와 자격증 발급비는 별도입니다.{' '}
          {scuba && '만 15세 미만 주니어 과정과 스페셜티는 개별 문의해 주세요.'}
        </p>
        <Actions interest={type} />
      </Section>
      {!scuba && <Standards />}
      <Guide />
      <FAQ />
    </>
  )
}
export function Course() {
  const { id } = useParams(),
    { courses, instructors, testimonials } = useSite(),
    c = courses.find((c) => c.id === id),
    efr = courses.find((c) => c.id === 'efr')
  if (!c) return <Section title="과정을 찾을 수 없습니다" to="/courses" link="교육 과정 목록" />
  const needEfr = ['four', 'rescue', 'master'].includes(id)
  return (
    <>
      <Banner label={c.type + ' / ' + c.level} title={c.title} desc={c.desc} image={c.image} />
      <Section
        id="course-info"
        title="교육 상세"
        to={'/courses' + (c.type === '스쿠버다이빙' ? '?type=scuba' : '')}
        link="과정 목록"
      >
        <Rows
          rows={[
            ['추천 대상', c.target],
            ['참가 조건', c.condition],
            ['최대 수심', c.depth],
            ['교육 순서', c.plan],
            ['회차와 일정', c.sessions || '신청 전 강사와 회차 및 일정을 조율합니다.'],
            [
              '교육비 (VAT 포함)',
              '1인 등록 ' + won(c.price) + (c.group ? ' · 2인 이상 1인당 ' + won(c.group) : ''),
            ],
            ['포함 비용', id === 'efr' ? '이론과 실습 교육' : '강습 및 장비 대여 (5m 풀장 슈트 제외)'],
            ['별도 비용', id === 'efr' ? '협회 발급비 별도' : guide[3][1]],
            ['준비물', id === 'efr' ? '온라인 이러닝 이수 확인' : '수영복, 수건, 세면도구'],
            ['담당 강사', c.coach || instructors.map((i) => i.title).join(' · ') || '상담 후 배정'],
            ['수업 장소', c.place || '희망 일정과 지역에 따라 상담 후 확정'],
          ]}
        />
        {needEfr && efr && (
          <aside>
            <Link className="textlink" to="/courses/efr">
              {id === 'four' ? '4과정 + EFR 함께 준비하기 · ' : ''}EFR 응급처치 과정 {won(efr.price)}{' '}
              (VAT 포함) ↗
            </Link>
          </aside>
        )}
        <Actions interest={c.title} />
      </Section>
      {c.type === '프리다이빙' && !['efr', 'trial', 'survival'].includes(id) && <Standards />}
      <Guide />
      {testimonials.length > 0 && (
        <Section title="원스 다이브 수강 후기" tone="pale">
          <div className="grid">
            {testimonials.map(({ title: q, desc: a, id: reviewId }) => (
              <article className="box" key={reviewId} data-entry={reviewId}>
                <h3>{q}</h3>
                <p>{a}</p>
              </article>
            ))}
          </div>
        </Section>
      )}
      <FAQ />
      <div className="center pad">
        <ContactButton params={'?interest=' + encodeURIComponent(c.title)} />
      </div>
    </>
  )
}
