import React, { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { Eye, MapPin, Monitor, Smartphone, Maximize2, ArrowUpRight, Scan } from 'lucide-react'
import { Context, Dialog, Footer, Header, useSite } from './ui'
import SitePages from './SitePages'
import { locations, draftSite, placements, pageName } from './placement'
import './preview.css'

export function Locations({ tab }) {
  const data = useSite()
  return (
    <div className="places">
      <b>
        <MapPin size={15} />
        적용 위치
      </b>
      {locations[tab].map(([page, part]) => (
        <a key={page} target="_blank" rel="noreferrer" href={'/' + page}>
          {pageName(page)} › {part}
          <ArrowUpRight size={13} />
        </a>
      ))}
      {['notices', 'videos', 'posts', 'testimonials', 'questions'].includes(tab) &&
        !data.community[
          'show' +
            {
              notices: 'Notices',
              videos: 'Videos',
              posts: 'Posts',
              testimonials: 'Journal',
              questions: 'Faq',
            }[tab]
        ] && <span>커뮤니티에서 해당 영역을 숨겼습니다.</span>}
    </div>
  )
}

// Render the public components in a separate, read-only browsing context.
// No second Firebase connection and no draft data in URLs or local storage.
function View({ doc, data, view, reset, report, picker }) {
  useLayoutEffect(() => {
    if (!picker) return
    const targets = new Map()
    for (const area of picker.areas) {
      if (!area.selector) continue
      for (const node of doc.querySelectorAll(area.selector)) {
        node.dataset.selectArea = area.title
        node.tabIndex = 0
        node.setAttribute('aria-label', area.title + ' 편집')
        targets.set(node, area)
      }
    }
    const choose = (e) => {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      e.stopPropagation()
      const hit = e.target.closest('[data-select-area]')
      if (!hit) return
      let area = targets.get(hit)
      const id = e.target.closest('[data-entry]')?.dataset.entry
      if (area.tab === 'community' && id) area = { ...area, field: 'benefit-' + id }
      const stat = e.target.closest('[data-stat]')
      if (stat)
        area = {
          ...area,
          field: ['members', 'training', 'regular', 'trips'][
            Array.from(stat.parentNode.children).indexOf(stat)
          ],
        }
      if (area.tab === 'events' && e.target.closest('a[href^="/tours/"]'))
        area = { ...area, tab: 'tours' }
      if (area.tab === 'testimonials') {
        const tab = e.target.closest('.tabs button')?.textContent
        if (tab === '유튜브') area = { ...area, tab: 'videos' }
        if (tab === '투어 사진') area = { ...area, tab: 'photos', field: '바다' }
      }
      picker.choose(area, id)
    }
    const cancel = (e) => e.preventDefault()
    doc.addEventListener('submit', cancel, true)
    doc.addEventListener('click', choose, true)
    doc.addEventListener('keydown', choose, true)
    return () => {
      doc.removeEventListener('submit', cancel, true)
      doc.removeEventListener('click', choose, true)
      doc.removeEventListener('keydown', choose, true)
    }
  }, [doc, picker])
  useLayoutEffect(() => {
    if (picker) return
    const win = doc.defaultView
    let active = true
    function locate() {
      if (!active || !win) return
      doc
        .querySelectorAll('[data-preview-focus]')
        .forEach((el) => el.removeAttribute('data-preview-focus'))
      const el = doc.querySelector(view.selector) || (view.fallback && doc.querySelector(view.fallback))
      report(!el)
      if (!el) {
        win.scrollTo(0, 0)
        return
      }
      if (el.tagName === 'DETAILS') el.open = true
      el.setAttribute('data-preview-focus', '')
      const { top, height } = el.getBoundingClientRect()
      const safeTop = doc.querySelector('header')?.offsetHeight || 0
      const gap = el.matches('.hero,.banner')
        ? 0
        : Math.max(12, (win.innerHeight - safeTop - height) / 2)
      win.scrollBy(0, top - (el.matches('.hero') ? 0 : safeTop) - gap)
    }
    locate()
    const frame = requestAnimationFrame(locate)
    doc.fonts?.ready.then(locate)
    const observer = new ResizeObserver(locate)
    observer.observe(doc.body)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [
    doc,
    data,
    view.path,
    view.selector,
    view.month,
    view.notice,
    view.fallback,
    view.photo,
    view.journal,
    reset,
  ])
  return (
    <Context.Provider value={{ data, ready: true, preview: view }}>
      <MemoryRouter initialEntries={[view.path]} key={[view.path, view.journal, view.photo].join('|')}>
        <Header />
        <main className={view.path === '/' ? '' : 'inner'}>
          <SitePages />
        </main>
        <Footer />
      </MemoryRouter>
    </Context.Provider>
  )
}

function Frame({ data, view, picker, desktop, original }) {
  const frame = useRef(null),
    box = useRef(null)
  const [target, ready] = useState(null),
    [missing, report] = useState(false),
    [size, resize] = useState({ w: 390, h: 620 })
  const [jump, seek] = useState(0)
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([r]) => resize({ w: r.contentRect.width, h: r.contentRect.height }))
    obs.observe(box.current)
    return () => obs.disconnect()
  }, [])
  useEffect(() => {
    const doc = frame.current.contentDocument
    doc.documentElement.lang = 'ko'
    const styles = [...document.head.querySelectorAll('link[rel="stylesheet"],style')].map((s) =>
      s.cloneNode(true),
    )
    const focus = doc.createElement('style')
    focus.textContent =
      '[data-preview-focus]{outline:3px solid #00acac!important;outline-offset:-3px!important;box-shadow:0 0 0 3px #00acac24!important} body{overflow-x:hidden} *{animation:none!important;transition:none!important} html{scrollbar-width:thin} .range-bar[data-preview-focus]{outline-width:2px!important}'
    if (picker)
      focus.textContent +=
        'header{pointer-events:none} [data-select-area]{position:relative;cursor:pointer;outline:2px dashed #00a8a8;outline-offset:-3px} [data-select-area]:hover,[data-select-area]:focus{outline:4px solid #00a8a8;outline-offset:-4px} [data-select-area] *{cursor:pointer} [data-select-area]::before{content:attr(data-select-area) "  ✎";position:absolute;z-index:5;top:5px;right:5px;left:auto;bottom:auto;display:block;width:fit-content;max-width:90%;height:auto;background:#00777b;color:white;border-radius:6px;line-height:1.3;font-size:13px;font-weight:600;padding:6px 9px;pointer-events:none}'
    doc.head.append(...styles, focus)
    const mount = doc.createElement('div')
    mount.inert = !picker
    doc.body.append(mount)
    const root = createRoot(mount)
    ready({ doc, root })
    return () => {
      queueMicrotask(() => {
        root.unmount()
        mount.remove()
        focus.remove()
        styles.forEach((el) => el.remove())
      })
    }
  }, [])
  const width = desktop ? 1280 : Math.min(406, Math.max(320, size.w))
  const scale = Math.min(1, size.w / width) || 1
  useEffect(() => {
    if (target)
      target.root.render(
        <View
          picker={picker}
          doc={target.doc}
          data={data}
          view={view}
          report={report}
          reset={[width, size.h, jump, original].join()}
        />,
      )
  }, [target, data, view, width, size.h, jump, original, picker])
  const message =
    view.notice || (missing ? view.missing || '이 위치에는 현재 표시할 내용이 없습니다.' : '')
  return (
    <>
      <div className="preview-window" ref={box}>
        <iframe
          ref={frame}
          title="사이트 미리보기"
          tabIndex={-1}
          style={{ width, height: Math.max(1, size.h / scale), transform: 'scale(' + scale + ')' }}
        />
        {message && <div className="preview-empty">{message}</div>}
      </div>
      {!picker && (
        <div className="preview-note">
          <span>
            {view.hint ||
              (original ? '지금 방문자에게 보이는 내용입니다.' : '청록색 테두리가 선택한 부분입니다.')}
          </span>
          <button type="button" onClick={() => seek(jump + 1)}>
            <Scan size={15} />
            위치 찾기
          </button>
        </div>
      )}
    </>
  )
}

function Viewer({ data, current, views, index, setIndex, expand, exists, large }) {
  const [published, compare] = useState(false),
    [desktop, setDesktop] = useState(false)
  useEffect(() => compare(false), [data])
  const active = views[index] || views[0]
  const view = published ? { ...active, notice: undefined, hint: undefined } : active
  return (
    <div className={'viewer' + (large ? ' enlarged' : '')}>
      <div className="viewer-head">
        <b>
          <Eye size={17} />
          미리보기
        </b>
        {large ? (
          <div className="devices">
            <button
              type="button"
              aria-pressed={!desktop}
              onClick={() => setDesktop(false)}
              aria-label="모바일 화면"
            >
              <Smartphone size={17} />
            </button>
            <button
              type="button"
              aria-pressed={desktop}
              onClick={() => setDesktop(true)}
              aria-label="PC 화면"
            >
              <Monitor size={17} />
            </button>
          </div>
        ) : (
          <button type="button" onClick={expand}>
            <Maximize2 size={15} />
            크게 보기
          </button>
        )}
      </div>
      <div className="viewer-toolbar">
        {views.length === 1 ? (
          <strong>{active.label}</strong>
        ) : (
          <select aria-label="적용 위치 선택" value={index} onChange={(e) => setIndex(+e.target.value)}>
            {views.map((v, i) => (
              <option key={i} value={i}>
                {v.label}
              </option>
            ))}
          </select>
        )}
        {exists ? (
          <div className="compare">
            <button type="button" aria-pressed={!published} onClick={() => compare(false)}>
              수정본
            </button>
            <button type="button" aria-pressed={published} onClick={() => compare(true)}>
              현재 공개본
            </button>
          </div>
        ) : (
          <span>새 항목</span>
        )}
      </div>
      <Frame
        data={published ? current : data}
        original={published}
        view={view}
        desktop={desktop}
        large={large}
      />
    </div>
  )
}

export function usePlacement(tab, draft, batch, field, exists, page) {
  const current = useSite()
  const [large, expand] = useState(false)
  const [choice, select] = useState(null)
  const data = useMemo(() => draftSite(current, tab, draft, batch), [current, tab, draft, batch])
  const views = placements(tab, draft, field, data, batch)
  const index = Math.max(
    0,
    views.findIndex((v) =>
      choice?.field === field
        ? choice.label === v.label
        : !field && v.path === (page === 'home' ? '/' : '/' + page),
    ),
  )
  const choose = (i) => select({ field, label: views[i].label })
  const props = { views, index, setIndex: choose, data, current, exists, expand: () => expand(true) }
  const [side, setSide] = useState(false)
  useEffect(() => {
    const screen = window.matchMedia('(min-width: 1160px) and (min-height: 650px)')
    const change = () => setSide(screen.matches)
    change()
    screen.addEventListener('change', change)
    return () => screen.removeEventListener('change', change)
  }, [])
  return {
    preview: (
      <>
        {side && !large && <Viewer {...props} />}
        {large && (
          <Dialog label="전체 미리보기" className="preview-dialog" close={() => expand(false)}>
            <Viewer {...props} large />
          </Dialog>
        )}
      </>
    ),
    button: (
      <button type="button" className="tool preview-btn" onClick={() => expand(true)}>
        <Eye />
        미리보기
      </button>
    ),
    crumb: (
      <div className="edit-scope">
        <div>
          <MapPin size={15} />
          <b>적용 위치</b>
        </div>
        <div className="target-list">
          {views.map((v, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              onClick={() => {
                choose(i)
                if (!side) expand(true)
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
        <small>입력하면 미리보기에 표시되고, 저장하면 사이트에 공개됩니다.</small>
      </div>
    ),
  }
}

export function PagePicker({ name, path, areas, choose, close }) {
  const data = useSite()
  const [desktop, screen] = useState(window.innerWidth >= 960)
  return (
    <Dialog label="실제 화면에서 선택" className="preview-dialog" close={close}>
      <div className="viewer enlarged picking">
        <div className="viewer-head">
          <b>{name} · 수정할 영역 선택</b>
          <div className="devices">
            <button
              type="button"
              aria-pressed={!desktop}
              onClick={() => screen(false)}
              aria-label="모바일 화면"
            >
              <Smartphone size={17} />
            </button>
            <button
              type="button"
              aria-pressed={desktop}
              onClick={() => screen(true)}
              aria-label="PC 화면"
            >
              <Monitor size={17} />
            </button>
          </div>
        </div>
        <p>청록색 테두리 안을 누르면 해당 편집 화면이 열립니다.</p>
        <Frame view={{ path }} data={data} picker={{ areas, choose }} desktop={desktop} />
      </div>
    </Dialog>
  )
}
