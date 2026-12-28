import React, { useEffect, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './style.css'
import { nav } from './data'
import { siteData } from './content'
import './design.css'
import { Header, Footer, Context, ContactButton } from './ui'
import SitePages from './SitePages'
const Admin = lazy(() => import('./Admin'))
function App() {
  const [data, set] = useState(siteData),
    [ready, load] = useState(false)
  const { pathname, hash } = useLocation()
  const admin = /^\/admin\/?$/i.test(pathname)
  useEffect(() => {
    let unsubscribe
    import('./db')
      .then(({ listen }) => {
        unsubscribe = listen(
          (value) => {
            set(siteData(value))
            load(true)
          },
          () => load(false),
        )
      })
      .catch(() => load(false))
    return () => unsubscribe?.()
  }, [])
  useEffect(() => {
    const key = pathname.split('/')[1],
      title =
        nav.find((n) => n[0] === key)?.[1] ||
        {
          training: '훈련일지 작성',
          photo: '촬영·편집',
          gear: '장비 큐레이션',
          admin: '관리자',
          privacy: '개인정보처리방침',
          terms: '이용약관',
        }[key]
    document.title = title ? title + ' | 원스 다이브' : '원스 다이브 | 원먼스 프리다이빙 & 스쿠버다이빙'
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <Context.Provider value={{ data, ready }}>
      <Header />
      <main className={pathname === '/' ? '' : 'inner'}>
        <Suspense fallback={<div className="wrap pad">불러오는 중…</div>}>
          {admin ? <Admin /> : <SitePages />}
        </Suspense>
      </main>
      {!admin && (
        <>
          <Footer />
          <ContactButton floating />
        </>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
