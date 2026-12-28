import React, { useState, useEffect, useContext } from 'react'
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from 'firebase/firestore'
import { app, db, saveSite, emulator } from './db'
import { Context, Rows } from './ui'
import { statusList, calendarTypes } from './data'
import { today } from './dates'
const auth = getAuth(app)
if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9299', { disableWarnings: true })
function Inbox() {
  const [items, set] = useState([]),
    [error, fail] = useState(false)
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, 'inquiries'), orderBy('created', 'desc')),
        (s) => set(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => fail(true),
      ),
    [],
  )
  async function change(x, remove) {
    if (remove && !confirm('이 상담 기록을 영구 삭제하시겠습니까?')) return
    const ref = doc(db, 'inquiries', x.id)
    try {
      if (remove) await deleteDoc(ref)
      else await updateDoc(ref, { handled: !x.handled })
    } catch {
      fail(true)
    }
  }
  return (
    <>
      <h2>상담 문의 {items.length}건</h2>
      <p>상담 종료 후 30일 이내에 기록을 삭제해 주세요.</p>
      {error && <p role="alert">조회 또는 처리에 실패했습니다.</p>}
      {items.map((x) => (
        <details key={x.id}>
          <summary>
            {x.handled ? '처리 완료' : '새 문의'} · {x.name} · {x.interest}{' '}
            <small>{x.created?.toDate().toLocaleString('ko-KR')}</small>
          </summary>
          <Rows
            rows={[
              ['연락처', x.phone],
              ['희망 날짜', x.date],
              ['인원', x.people + '명'],
              ['수영', x.swim],
              ['희망 강사', x.coach],
              ['동의', x.tourConsent ? '개인정보 및 투어 취소 규정 동의' : '개인정보 동의'],
            ]}
          />
          <div className="actions">
            <button className="btn primary" onClick={() => change(x)}>
              {x.handled ? '미처리로 변경' : '처리 완료'}
            </button>
            <button className="btn outline" onClick={() => change(x, true)}>
              삭제
            </button>
          </div>
        </details>
      ))}
    </>
  )
}
const tabs = {
  inbox: '상담 문의',
  courses: '과정·가격',
  tours: '투어',
  instructors: '강사',
  notices: '공지',
  events: '캘린더',
  photos: '사진',
  settings: '연결·사이트 정보',
}
const img = '사진 (https 주소 또는 hero, boat, pool, crew, gear, line, manta, scuba)'
const schema = {
  courses: {
    title: '과정명',
    type: ['프리다이빙', '스쿠버다이빙'],
    level: '단계',
    price: '1인 교육비 (원)',
    group: '2인 이상 1인당 (원)',
    depth: '최대 수심',
    desc: '한 줄 소개',
    target: '추천 대상',
    condition: '참가 조건',
    plan: '교육 순서',
    sessions: '회차별 일정',
    place: '장소',
    coach: '담당 강사',
    image: img,
    popular: '홈 인기 과정 표시 (상위 3개)',
  },
  tours: {
    title: '지역·투어명',
    status: statusList,
    date: '일정',
    cost: '가격 (단위 포함)',
    capacity: '정원',
    booked: '현원',
    guides: '인솔 강사 수',
    image: img,
    desc: '소개·해양 생물',
    plan: '일자별 일정',
    condition: '참가 자격',
    includes: '포함 사항',
    excludes: '불포함 사항',
    stay: '숙소',
    flight: '항공편',
    packing: '준비물',
    insurance: '보험 안내',
  },
  instructors: {
    title: '이름',
    role: '직책',
    image: img,
    free: '프리다이빙 교육',
    safety: '안전·심판',
    scuba: '스쿠버·응급처치',
    sea: '바다·여행',
    channel: '채널',
  },
  notices: { title: '공지 제목', date: '게시 날짜', desc: '공지 내용' },
  events: { title: '일정 제목', type: calendarTypes, date: '날짜', time: '시간 (예 09:00–13:00)' },
  photos: { title: '사진 설명', group: ['풀장', '바다'], image: img },
  settings: {
    kakao: '카카오톡 1:1 채팅 URL',
    article: '대표 인터뷰 원문 URL',
    store: '스마트스토어 URL',
    phone: '대표 전화',
    email: '이메일',
    marine: '수상레저사업 등록번호',
    sales: '통신판매업 신고번호',
    membership: '회원 조건·입장료',
    shoot: '촬영 가격(VAT 포함)·결과물 수량·전달 기간',
    ...Object.fromEntries(calendarTypes.map((t, i) => ['cal' + i, t + ' · 공개 Google 캘린더 ID'])),
  },
}
function Editor({ tab }) {
  const { data, ready } = useContext(Context),
    [item, edit] = useState(null),
    [msg, notify] = useState(''),
    [busy, lock] = useState(false)
  const single = tab === 'settings',
    items = single ? [data.settings] : data[tab]
  const start = (entry) => {
    edit({ value: entry || { id: crypto.randomUUID() }, revision: data.revision || 0 })
    notify('')
  }
  async function save(event, remove = false) {
    event?.preventDefault()
    if (!ready || busy) return
    const x = { ...item.value }
    if (remove && !confirm('선택한 항목을 삭제할까요?')) return
    if (!remove) {
      const form = new FormData(event.currentTarget)
      for (const [k, label] of Object.entries(schema[tab])) {
        const value = String(form.get(k) || '').trim()
        x[k] = k === 'popular' ? value === 'on' : isNumber(k) && value !== '' ? Number(value) : value
        if (
          (['title', 'desc'].includes(k) && !value) ||
          (value && ['kakao', 'article', 'store'].includes(k) && !/^https:\/\/[^\s]+$/.test(value))
        )
          return notify(label + ' 입력을 확인해 주세요.')
      }
      if (tab === 'tours' && x.capacity !== '' && +x.booked > x.capacity)
        return notify('현원은 정원 이하여야 합니다.')
    }
    const arr = items.filter((i) => i.id !== x.id)
    const next = remove
      ? arr
      : items.some((i) => i.id === x.id)
        ? items.map((i) => (i.id === x.id ? x : i))
        : [x, ...items]
    lock(true)
    try {
      await saveSite({ ...data, [tab]: single ? x : next }, item.revision)
      edit(null)
      notify(remove ? '삭제했습니다.' : '저장했습니다.')
    } catch (e) {
      notify(
        e.message === 'conflict'
          ? '다른 변경이 먼저 저장되었습니다. 목록으로 돌아가 다시 열어주세요.'
          : '저장하지 못했습니다. 연결과 권한을 확인해 주세요.',
      )
    } finally {
      lock(false)
    }
  }
  const isNumber = (k) =>
    ['price', 'capacity', 'booked', 'guides'].includes(k) || (k === 'group' && tab === 'courses')
  if (!ready) return <p>공개 데이터를 불러오는 중입니다. 연결과 권한을 확인해 주세요.</p>
  return (
    <>
      <div className="flex">
        <h2>{tabs[tab]}</h2>
        {!item && (
          <button className="btn primary" onClick={() => start(single ? data.settings : null)}>
            {single ? '설정 편집' : '+ 추가'}
          </button>
        )}
      </div>
      {['settings', 'events'].includes(tab) && (
        <p>
          공개 정보만 입력하세요. 캘린더에는 수강생 이름, 연락처를 적지 마세요. 공개 Google 캘린더의 ID를
          연결·사이트 정보에서 설정할 수 있습니다.
        </p>
      )}
      <p role="status">{msg}</p>
      {item ? (
        <form className="form" onSubmit={save}>
          {Object.entries(schema[tab]).map(([key, label]) => {
            const area = [
              'plan',
              'desc',
              'membership',
              'shoot',
              'sessions',
              'free',
              'condition',
            ].includes(key)
            const props = {
              name: key,
              required:
                ['title', 'price', 'desc'].includes(key) ||
                (['events', 'notices'].includes(tab) && key === 'date') ||
                (tab === 'photos' && key === 'image'),
              defaultValue: item.value[key] ?? (key === 'date' && tab !== 'tours' ? today() : ''),
            }
            if (key === 'popular')
              return (
                <label key={key} className="check">
                  <input type="checkbox" name={key} defaultChecked={item.value[key]} />
                  {label}
                </label>
              )
            return (
              <label key={key} className={area ? 'full' : ''}>
                {Array.isArray(label)
                  ? { group: '분류', type: '종류', status: '모집 상태' }[key]
                  : label}
                {Array.isArray(label) ? (
                  <select {...props}>
                    {label.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : area ? (
                  <textarea rows="3" {...props} />
                ) : (
                  <input
                    {...props}
                    type={
                      isNumber(key)
                        ? 'number'
                        : key === 'date' && tab !== 'tours'
                          ? 'date'
                          : key === 'email'
                            ? 'email'
                            : 'text'
                    }
                    min={isNumber(key) ? 0 : undefined}
                    maxLength={key === 'title' ? 80 : undefined}
                    pattern={key.startsWith('cal') ? '.+@.+' : undefined}
                  />
                )}
              </label>
            )
          })}
          <div className="full actions">
            <button className="btn primary" disabled={busy}>
              저장
            </button>
            <button type="button" className="btn outline" onClick={() => edit(null)}>
              취소
            </button>
            {!single && items.some((i) => i.id === item.value.id) && (
              <button type="button" className="error" disabled={busy} onClick={() => save(null, true)}>
                삭제
              </button>
            )}
          </div>
        </form>
      ) : single ? (
        <Rows
          rows={Object.entries(schema.settings).map(([k, label]) => [
            label,
            data.settings[k] || '미설정',
          ])}
        />
      ) : (
        items.map((i) => (
          <button className="adminrow" key={i.id} onClick={() => start(i)}>
            <b>{i.title}</b>
            <span>{i.status || i.date || i.level} · 수정</span>
          </button>
        ))
      )}
    </>
  )
}
export default function Admin() {
  const [state, set] = useState('loading'),
    [message, notify] = useState(''),
    [tab, select] = useState('inbox')
  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return set('login')
        try {
          const docSnap = await getDoc(doc(db, 'admins', user.uid))
          if (auth.currentUser === user) set(docSnap.exists() ? 'ok' : 'denied')
        } catch {
          set('failed')
        }
      }),
    [],
  )
  async function login(e) {
    e.preventDefault()
    const values = new FormData(e.currentTarget)
    notify('로그인 중…')
    try {
      await setPersistence(auth, browserSessionPersistence)
      await signInWithEmailAndPassword(auth, values.get('email').trim(), values.get('password'))
      notify('')
    } catch {
      notify('로그인할 수 없습니다. 계정 정보와 네트워크를 확인해 주세요.')
    }
  }
  const logout = () => signOut(auth)
  return (
    <div className="admin wrap">
      {state === 'loading' ? (
        <p>로그인 확인 중…</p>
      ) : state === 'login' ? (
        <form className="login stack" onSubmit={login}>
          <span className="eyebrow">ONE’S DIVE</span>
          <h2>관리자 로그인</h2>
          <label>
            이메일
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            비밀번호
            <input type="password" name="password" required autoComplete="current-password" />
          </label>
          <button className="btn primary">로그인</button>
          <p role="status">{message}</p>
        </form>
      ) : (
        <>
          <div className="flex">
            <h2>사이트 관리</h2>
            <button onClick={logout}>로그아웃</button>
          </div>
          {state === 'ok' ? (
            <>
              <div className="tabs">
                {Object.entries(tabs).map(([k, v]) => (
                  <button key={k} aria-pressed={tab === k} onClick={() => select(k)}>
                    {v}
                  </button>
                ))}
              </div>
              {tab === 'inbox' ? <Inbox /> : <Editor key={tab} tab={tab} />}
            </>
          ) : (
            <aside>
              {state === 'denied'
                ? '등록된 관리자만 접근할 수 있습니다.'
                : '관리자 권한을 확인하지 못했습니다.'}
            </aside>
          )}
        </>
      )}
    </div>
  )
}
