import React, { useState, useEffect } from 'react'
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
import { app, db, emulator } from './db'
import { Rows } from './ui'
import Workspace from './Workspace'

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
export default function Admin() {
  const [state, set] = useState('loading'),
    [message, notify] = useState('')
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
    <div className={state === 'ok' ? 'admin wrap logged' : 'admin wrap'}>
      {state === 'loading' ? (
        <p>로그인 확인 중…</p>
      ) : state === 'login' ? (
        <div className="signin">
          <div className="login-photo" />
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
        </div>
      ) : state === 'ok' ? (
        <Workspace Panel={Inbox} logout={logout} />
      ) : (
        <>
          <div className="flex">
            <h2>사이트 관리</h2>
            <button onClick={logout}>로그아웃</button>
          </div>
          <aside>
            {state === 'denied'
              ? '등록된 관리자만 접근할 수 있습니다.'
              : '관리자 권한을 확인하지 못했습니다.'}
          </aside>
        </>
      )}
    </div>
  )
}
