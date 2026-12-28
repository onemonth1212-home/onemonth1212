import React, { useState, useEffect, useContext } from 'react'
import {
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Pencil,
  Search,
  Plus,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import TrainingDesk from './TrainingDesk'
import PageMap, { PageNav, pageLabel } from './PageMap'
import { Locations } from './Preview'
import { Dialog, Context } from './ui'
import { saveSite } from './db'
import { tabs, defaults, singleTabs, prepareEntry, editedSite, formDataFor } from './management'
import { media, won } from './data'
import { byTime, today } from './dates'
import CalendarEditor from './CalendarEditor'
import EntryForm from './EntryForm'
import './admin.css'
function info(x, tab) {
  if (tab === 'tours')
    return [
      x.status,
      x.date,
      x.capacity > 0 ? '잔여 ' + Math.max(0, x.capacity - (+x.booked || 0)) + '석' : '',
    ]
      .filter(Boolean)
      .join(' · ')
  if (tab === 'courses')
    return [x.type, won(x.price), x.popular ? '홈 노출' : ''].filter(Boolean).join(' · ')
  if (tab === 'events') return [x.date, x.time, x.type].filter(Boolean).join(' · ')
  return x.tag || x.role || x.date || x.group || x.desc || ''
}
export default function Workspace({ Panel, logout }) {
  const { data, ready } = useContext(Context)
  const [page, setPage] = useState('home'),
    [target, setTarget] = useState(''),
    [area, setArea] = useState(''),
    [tab, select] = useState('map'),
    [item, edit] = useState(null),
    [msg, notify] = useState(''),
    [dirty, mark] = useState(false),
    [busy, lock] = useState(false),
    [q, search] = useState(''),
    [mode, switchMode] = useState('달력'),
    [menu, show] = useState(false),
    [day, pick] = useState(today())
  const calendarPage = page === 'calendar' && tab === 'events'
  const modal = tab === 'events' && !!item
  const editTab = item?.tab || tab
  const single = singleTabs.includes(tab)
  const items = single || tab === 'training' || tab === 'inbox' || tab === 'map' ? [] : data[tab]
  const reorder = tab !== 'events' && !q
  const list = items.filter((i) =>
    (i.title + ' ' + info(i, tab)).toLowerCase().includes(q.trim().toLowerCase()),
  )
  if (tab === 'events') list.sort(byTime)
  useEffect(() => {
    function guard(e) {
      if (dirty) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    function link(e) {
      if (
        dirty &&
        e.target.closest('a[href]')?.target !== '_blank' &&
        e.target.closest('a[href]') &&
        !discard()
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', guard)
    document.addEventListener('click', link, true)
    return () => {
      window.removeEventListener('beforeunload', guard)
      document.removeEventListener('click', link, true)
    }
  }, [dirty])
  const discard = () => !dirty || confirm('저장하지 않은 변경사항을 취소할까요?')
  const reset = () => {
    mark(false)
    notify('')
    search('')
    show(false)
    window.scrollTo(0, 0)
  }
  function goPage(name, mapOnly = false) {
    if (busy || !discard()) return
    reset()
    edit(null)
    setTarget('')
    setArea('')
    setPage(name)
    if (name === 'training') {
      select('training')
      return
    }
    if (name === 'inbox') {
      select('inbox')
      return
    }
    if (name === 'settings') {
      select('settings')
      start('settings', data.settings)
      return
    }
    if (name === 'calendar' && !mapOnly) {
      select('events')
      switchMode('달력')
      return
    }
    select('map')
  }
  function open(key, record, field = '', title = '') {
    if (busy || !discard()) return
    reset()
    if (key === 'inbox' || key === 'training') setPage(key)
    setTarget(field)
    setArea(title)
    select(key)
    if (singleTabs.includes(key) || record)
      start(key, record || formDataFor(key, data), undefined, field)
    else edit(null)
  }
  function start(key, record, date, field = target) {
    if (tab !== 'events' || (key !== 'tours' && key !== 'events')) reset()
    else notify('')
    edit({
      tab: key,
      field,
      value: record
        ? prepareEntry(key, record)
        : {
            ...defaults(key, date || (key === 'events' ? day : undefined)),
            ...(key === 'photos' && field ? { group: field } : {}),
            id: crypto.randomUUID(),
          },
      revision: data.revision || 0,
      key: crypto.randomUUID(),
    })
  }
  function exit() {
    if (!busy && discard()) {
      if (modal) mark(false)
      else reset()
      edit(null)
      if (single) {
        if (page === 'settings') setPage('home')
        select(page === 'training' ? 'training' : 'map')
      }
    }
  }
  function duplicate() {
    if (!discard()) return
    const copy = {
      ...item.value,
      id: crypto.randomUUID(),
      title: (item.value.title + ' 복사본').slice(0, tab === 'slides' ? 13 : 80),
    }
    if (editTab === 'tours')
      Object.assign(copy, { status: '오픈 예정', booked: 0, date: '', startDate: '', endDate: '' })
    if (tab === 'courses') copy.popular = false
    if (!modal) reset()
    edit({ tab: editTab, value: copy, key: copy.id, revision: item.revision })
    mark(true)
  }
  async function persist(values, remove) {
    const id = item.value.id
    const next = editedSite(data, editTab, id, values)
    if (tab === 'slides' && !next.slides.length) throw Error('lastSlide')
    if (tab === 'slides' && next.slides.length > 5) throw Error('maxSlides')
    lock(true)
    try {
      await saveSite(next, item.revision)
      if (modal) {
        mark(false)
        if (editTab === 'events' && values[0]?.date && values[0].date !== item.value.date)
          pick(values[0].date)
      } else reset()
      edit(null)
      if (single && page !== 'settings') select(page === 'training' ? 'training' : 'map')
      notify(remove ? '삭제했습니다.' : '저장했습니다.')
    } finally {
      lock(false)
    }
  }
  async function move(index, n) {
    if (busy) return
    const arr = [...items]
    ;[arr[index], arr[index + n]] = [arr[index + n], arr[index]]
    lock(true)
    try {
      await saveSite({ ...data, [tab]: arr }, data.revision || 0)
      notify('표시 순서를 변경했습니다.')
    } catch {
      notify('저장하지 못했습니다. 최신 순서를 확인하고 다시 시도해 주세요.')
    } finally {
      lock(false)
    }
  }
  const editor = item && (
    <EntryForm
      key={item.key}
      tab={editTab}
      page={page}
      initialField={item.field}
      entry={item.value}
      exists={singleTabs.includes(editTab) || data[editTab].some((x) => x.id === item.value.id)}
      persist={persist}
      exit={exit}
      clone={duplicate}
      setDirty={mark}
      setSaving={lock}
      open={open}
      modal={modal}
    />
  )
  return (
    <div className="manage">
      <div className="work-heading">
        <div>
          <span className="eyebrow">ONE’S DIVE</span>
          <h1>사이트 관리</h1>
        </div>
        <div>
          <a className="tool" target="_blank" rel="noreferrer" href="/">
            사이트 보기
            <ArrowUpRight />
          </a>
          <button
            className="tool"
            onClick={() => {
              if (discard()) logout()
            }}
          >
            로그아웃
          </button>
        </div>
      </div>
      <div className="workspace">
        <aside className={'sidebar' + (menu ? ' expanded' : '')}>
          <button className="mobile-select" onClick={() => show(!menu)} aria-expanded={menu}>
            페이지 선택 · {pageLabel(page)}
            <ChevronDown />
          </button>
          <PageNav page={page} ready={ready} disabled={busy} onSelect={goPage} />
        </aside>
        <div className="content-panel">
          {!calendarPage &&
            page !== 'training' &&
            page !== 'inbox' &&
            page !== 'settings' &&
            tab !== 'map' && (
              <div className="page-path">
                <button onClick={() => goPage(page, true)}>{pageLabel(page)} 페이지</button>
                <ChevronRight size={14} />
                <b>{area || tabs[tab]}</b>
              </div>
            )}
          {msg && (
            <div className="notice" role="status">
              <CheckCircle2 size={17} />
              {msg}
            </div>
          )}
          {modal && (
            <Dialog
              className="calendar-modal"
              label={editTab === 'events' ? '일정 편집' : '투어 편집'}
              close={exit}
            >
              <div className="modal-content" key={item.key}>
                {editor}
              </div>
            </Dialog>
          )}
          {tab === 'training' ? (
            <TrainingDesk editBanner={() => open('covers', null, 'training', '훈련일지 배너')} />
          ) : tab === 'inbox' ? (
            <Panel />
          ) : !ready ? (
            <p>공개 정보를 불러오는 중입니다.</p>
          ) : tab === 'map' ? (
            <PageMap key={page} page={page} open={open} />
          ) : item && !modal ? (
            editor
          ) : (
            <>
              <div className="flex">
                <h2>
                  {tabs[tab]}{' '}
                  {!single && (
                    <small>
                      {tab === 'events'
                        ? items.length +
                          data.tours.filter((t) => t.startDate && t.calendar !== false).length
                        : items.length}
                    </small>
                  )}
                </h2>
                {!(tab === 'slides' && items.length >= 5) && (
                  <button
                    className="tool main-tool"
                    onClick={() => start(tab, single ? formDataFor(tab, data) : null)}
                  >
                    {single ? (
                      <>
                        <Pencil />
                        편집
                      </>
                    ) : (
                      <>
                        <Plus />
                        {tab === 'events' ? '일정 추가' : '추가'}
                      </>
                    )}
                  </button>
                )}
              </div>
              {!calendarPage && <Locations tab={tab} />}
              {tab === 'events' && page === 'calendar' && (
                <button className="return-map" onClick={() => goPage(page, true)}>
                  화면 구성·배너·Google 캘린더 연결 <ChevronRight size={14} />
                </button>
              )}
              {single ? (
                <p>수정 내용은 공개 사이트에서 바로 확인할 수 있습니다.</p>
              ) : (
                <>
                  {tab === 'events' && (
                    <div className="switch">
                      {['달력', '일정 목록'].map((t) => (
                        <button
                          aria-pressed={mode === t}
                          key={t}
                          onClick={() => {
                            switchMode(t)
                            search('')
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                  {tab === 'events' && mode === '달력' ? (
                    <CalendarEditor
                      data={data}
                      day={day}
                      pick={pick}
                      edit={(x) => start(tab, x)}
                      add={(d) => start(tab, null, d)}
                      openTour={(id) =>
                        start(
                          'tours',
                          data.tours.find((t) => t.id === id),
                        )
                      }
                    />
                  ) : (
                    <>
                      {items.length > 3 && (
                        <div className="search">
                          <Search />
                          <input
                            aria-label="목록 검색"
                            type="search"
                            value={q}
                            onChange={(e) => search(e.target.value)}
                            placeholder={tabs[tab] + ' 검색'}
                          />
                        </div>
                      )}
                      {tab === 'videos' && (
                        <p>
                          {items.length
                            ? '등록한 영상이 목록 순서로 노출됩니다. 모든 영상을 지우면 최신 영상 3개를 자동으로 불러옵니다.'
                            : '원먼스 최신 영상 3개를 자동으로 표시 중입니다. 영상을 추가하면 직접 고른 목록으로 바뀝니다.'}
                        </p>
                      )}
                      {tab === 'photos' && (
                        <p>
                          {target === '바다'
                            ? '여기서 바다 분류 사진만 투어 사진에 표시됩니다. 풀장 사진은 촬영·편집에 표시됩니다.'
                            : '풀장과 바다 갤러리에 여러 장을 한 번에 올릴 수 있습니다.'}
                        </p>
                      )}
                      {tab === 'slides' && (
                        <p>첫 번째 사진부터 홈에 표시됩니다. 슬라이드는 5장까지 추가할 수 있습니다.</p>
                      )}
                      {tab === 'tours' && <p>출발일을 입력하면 사이트 캘린더에 표시할 수 있습니다.</p>}
                      <div className="item-list">
                        {!list.length && (
                          <p>
                            {q
                              ? '검색 결과가 없습니다.'
                              : '등록된 항목이 없습니다. 추가 버튼으로 시작하세요.'}
                          </p>
                        )}
                        {list.map((x, i) => (
                          <div key={x.id} className="item-row">
                            <button className="adminrow" onClick={() => start(tab, x)}>
                              {x.image && <img src={media(x.image)} alt="" />}
                              <div>
                                <b>{x.title}</b>
                                <small>{info(x, tab)}</small>
                              </div>
                              <Pencil />
                            </button>
                            {reorder && (
                              <div className="sort-buttons">
                                <button
                                  disabled={!i || busy}
                                  aria-label={x.title + ' 위로'}
                                  onClick={() => move(i, -1)}
                                >
                                  <ArrowUp />
                                </button>
                                <button
                                  disabled={i === list.length - 1 || busy}
                                  aria-label={x.title + ' 아래로'}
                                  onClick={() => move(i, 1)}
                                >
                                  <ArrowDown />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
