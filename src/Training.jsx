import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  NotebookPen,
  LockKeyhole,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react'
import { Banner, usePreview, Dialog } from './ui'
import { journal, errorMessage } from './trainingApi'
import TrainingEntry, { ReplyState } from './TrainingEntry'
import { today } from './dates'
import './training.css'

function Password({ confirm, writing }) {
  const [visible, toggle] = useState(false)
  const label = confirm ? '비밀번호 확인' : '비밀번호'
  return (
    <label>
      {label}{' '}
      <span className="pw-field">
        <input
          name={confirm ? 'repeat' : 'password'}
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          maxLength={128}
          placeholder={
            confirm ? '한 번 더 입력해 주세요' : writing ? '8자 이상' : '작성할 때 설정한 비밀번호'
          }
          autoComplete={writing ? 'new-password' : 'off'}
        />
        <button
          type="button"
          aria-label={label + (visible ? ' 가리기' : ' 보기')}
          aria-pressed={visible}
          onClick={() => toggle(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  )
}

function WritePost({ close, saved }) {
  const [error, warn] = useState('')
  const [busy, lock] = useState(false)
  const form = useRef(null),
    nonce = useRef(null)
  const dismiss = () => {
    if (busy) return
    const draft = ['title', 'name', 'training', 'question'].some((key) =>
      form.current.elements.namedItem(key).value.trim(),
    )
    if (!draft || confirm('작성 중인 내용이 사라집니다. 글쓰기를 닫을까요?')) close()
  }
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const input = Object.fromEntries(new FormData(form.current))
    const title = input.title.trim(),
      name = input.name.trim(),
      training = input.training.trim(),
      question = input.question.trim(),
      date = input.date
    if (!title || !name) return warn('제목과 이름을 입력해 주세요.')
    if (!date || date > today()) return warn('훈련일자는 오늘 또는 지난 날짜로 선택해 주세요.')
    if (!training && !question) return warn('훈련 내용이나 궁금한 내용을 한 가지 이상 적어 주세요.')
    if (input.password.trim().length < 8) return warn('비밀번호를 8자 이상 입력해 주세요.')
    if (input.repeat !== input.password) return warn('비밀번호가 서로 다릅니다.')
    warn('')
    lock(true)
    try {
      nonce.current ??= crypto.randomUUID()
      const { id } = await journal('write', {
        title,
        name,
        date,
        training,
        question,
        password: input.password,
        consent: input.consent === 'on',
        nonce: nonce.current,
      })
      saved(id)
    } catch (err) {
      warn(errorMessage(err))
      lock(false)
    }
  }
  return (
    <Dialog label="훈련일지 글쓰기" className="journal-modal journal-compose" close={dismiss}>
      <form ref={form} className="log-form" onSubmit={submit} autoComplete="off">
        <h2>훈련일지 글쓰기</h2>
        <p className="writing-note">
          <LockKeyhole size={15} />
          제목은 공개됩니다. 이름이나 연락처는 제목에 적지 마세요.
        </p>
        <fieldset disabled={busy}>
          <div className="log-pair post-heading">
            <label>
              제목
              <input
                name="title"
                required
                maxLength={80}
                placeholder="제목을 입력해 주세요"
                autoComplete="off"
              />
            </label>
            <label>
              이름
              <input
                name="name"
                required
                maxLength={40}
                placeholder="검색할 때 쓰는 이름"
                autoComplete="off"
              />
            </label>
          </div>
          <label>
            훈련일자
            <input
              name="date"
              type="date"
              required
              min="2000-01-01"
              max={today()}
              defaultValue={today()}
            />
          </label>
          <label>
            훈련 내용
            <textarea
              name="training"
              rows={3}
              maxLength={4000}
              placeholder="연습한 동작, 기록이나 어려웠던 점을 남겨 주세요."
            />
          </label>
          <label>
            궁금한 내용
            <textarea
              name="question"
              rows={3}
              maxLength={4000}
              placeholder="강사에게 질문만 남겨도 괜찮습니다."
            />
          </label>
          <div className="log-pair">
            <Password writing />
            <Password confirm writing />
          </div>
          <small>이 글을 열 때 필요한 비밀번호입니다. 잊어버리면 찾을 수 없습니다.</small>
          <div className="log-consent">
            <label className="check">
              <input type="checkbox" name="consent" required />
              개인정보 수집·이용과 목록 공개에 동의합니다. (필수)
            </label>
            <p>
              제목, 일부 가린 이름, 작성일과 답변 상태가 공개되며 이름 전체로 검색할 수 있습니다. 훈련
              이력 관리와 답변을 위해 이름, 훈련일자, 작성 내용, 작성일과 비밀번호 확인값을 삭제 요청 처리 또는
              관리자 삭제 시까지 보관합니다. 동의하지 않으면 등록이 제한됩니다.{' '}
              <Link className="textlink" to="/privacy" target="_blank">
                개인정보처리방침
              </Link>
            </p>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="post-actions">
            <button className="btn outline" type="button" onClick={dismiss}>
              취소
            </button>
            <button className="btn primary" type="submit">
              {busy ? '등록 중…' : '등록하기'}
              <ArrowRight size={17} />
            </button>
          </div>
        </fieldset>
      </form>
    </Dialog>
  )
}

function ReadPost({ post, close, update }) {
  const [busy, lock] = useState(false),
    [error, warn] = useState(''),
    [record, show] = useState(null)
  const input = useRef(null)
  useEffect(() => {
    if (!record) {
      const frame = requestAnimationFrame(() =>
        input.current?.querySelector('input')?.focus({ preventScroll: true }),
      )
      return () => cancelAnimationFrame(frame)
    }
    const timer = setTimeout(close, 300000)
    window.addEventListener('pagehide', close)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', close)
    }
  }, [record, close])
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const password = form.elements.namedItem('password').value
    warn('')
    lock(true)
    try {
      const { record } = await journal('read', { id: post.id, password })
      form.reset()
      show(record)
      update(post.id, !!record.reply)
    } catch (err) {
      warn(errorMessage(err))
      requestAnimationFrame(() => form.elements.namedItem('password')?.select())
    } finally {
      lock(false)
    }
  }
  return (
    <Dialog
      label={record ? '훈련일지 상세' : '비밀번호 확인'}
      className={'journal-modal ' + (record ? 'journal-detail' : 'journal-unlock')}
      close={close}
    >
      {record ? (
        <>
          <div className="eyebrow">
            <LockKeyhole size={14} />
            비공개 훈련일지
          </div>
          <TrainingEntry record={record} />
          <div className="detail-foot">
            <small>5분 후 자동으로 닫힙니다.</small>
            <button className="btn primary" onClick={close}>
              목록으로
            </button>
          </div>
        </>
      ) : (
        <form ref={input} onSubmit={submit} className="log-form" autoComplete="off">
          <span className="lock-symbol">
            <LockKeyhole size={23} />
          </span>
          <h2>비밀번호 확인</h2>
          <h3>{post.title}</h3>
          <p>글을 작성할 때 설정한 비밀번호를 입력하세요.</p>
          <fieldset disabled={busy}>
            <Password />
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="post-actions">
              <button className="btn primary" type="submit">
                {busy ? '확인 중…' : '확인'}
                <ArrowRight size={17} />
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </Dialog>
  )
}

export default function Training() {
  const preview = usePreview().path
  const [dialog, open] = useState(null),
    [posts, setPosts] = useState([]),
    [cursor, setCursor] = useState(null)
  const [input, edit] = useState(''),
    [query, setQuery] = useState(''),
    [busy, lock] = useState(!preview)
  const [error, warn] = useState(''),
    [fresh, highlight] = useState('')
  const latest = useRef(0)
  const close = useCallback(() => open(null), [])
  const fetchPosts = useCallback(
    async (name = '', after = null) => {
      if (preview) return
      const attempt = ++latest.current
      lock(true)
      warn('')
      if (!after) {
        setQuery(name)
        setPosts([])
        setCursor(null)
      }
      try {
        const result = await journal('board', { name, ...(after ? { after } : {}) })
        if (attempt !== latest.current) return
        setPosts((items) => (after ? [...items, ...result.posts] : result.posts))
        setCursor(result.after)
      } catch (err) {
        if (attempt === latest.current) warn(errorMessage(err))
      } finally {
        if (attempt === latest.current) lock(false)
      }
    },
    [preview],
  )
  useEffect(() => {
    fetchPosts()
    return () => {
      latest.current++
    }
  }, [fetchPosts])
  function search(name) {
    edit(name)
    highlight('')
    fetchPosts(name)
  }
  function saved(id) {
    close()
    highlight(id)
    edit('')
    fetchPosts()
  }
  function update(id, answered) {
    setPosts((all) => all.map((p) => (p.id === id ? { ...p, answered } : p)))
  }
  return (
    <div className="journal-page">
      <Banner
        label="TRAINING LOG"
        title="훈련일지"
        desc="오늘의 훈련을 기록하고, 궁금한 점은 강사에게 물어보세요."
      />
      <div className="wrap board-wrap">
        <div className="board-tools">
          <div>
            <h2>{query ? '검색 결과' : '전체 일지'}</h2>
            <p>제목을 누르고 비밀번호를 입력하면 본문과 강사 답글을 볼 수 있습니다.</p>
          </div>
          <form
            role="search"
            className="board-search"
            onSubmit={(e) => {
              e.preventDefault()
              search(input.trim())
            }}
          >
            <input
              type="search"
              name="authorSearch"
              aria-label="이름으로 검색"
              maxLength={40}
              value={input}
              onChange={(e) => edit(e.target.value)}
              placeholder="이름 전체로 검색"
              autoComplete="off"
            />
            <button aria-label="검색" type="submit">
              <Search size={20} />
            </button>
          </form>
          <button className="btn primary board-write" onClick={() => open('write')}>
            <NotebookPen size={18} />
            글쓰기
          </button>
        </div>
        {query && (
          <div className="active-search">
            <span>
              <b>‘{query}’</b> 님의 일지
            </span>
            <button type="button" onClick={() => search('')}>
              전체 목록 <X size={14} />
            </button>
          </div>
        )}
        {fresh && (
          <p className="board-success" role="status">
            <CheckCircle2 size={17} />
            훈련일지를 등록했습니다.
          </p>
        )}
        <div className="board-list" aria-busy={busy}>
          <div className="board-line board-labels" aria-hidden="true">
            <span>제목</span>
            <span>작성자</span>
            <span>작성일</span>
            <span>답변 상태</span>
            <span />
          </div>
          {posts.map((p) => (
            <button
              type="button"
              className={'board-line board-post' + (fresh === p.id ? ' just-added' : '')}
              key={p.id}
              onClick={() => open(p)}
              aria-haspopup="dialog"
            >
              <span className="post-title">
                <LockKeyhole size={16} />
                <strong>{p.title}</strong>
              </span>
              <span className="post-author">{p.author}</span>
              <time dateTime={p.date}>{p.date.replaceAll('-', '.')}</time>
              <ReplyState done={p.answered} />
              <ChevronRight className="post-next" size={17} />
            </button>
          ))}
          {!posts.length && !busy && !error && (
            <div className="board-empty">
              <span>{query ? <Search size={28} /> : <NotebookPen size={28} />}</span>
              <h3>{query ? '검색 결과가 없습니다.' : '아직 등록된 일지가 없습니다.'}</h3>
              <p>
                {query
                  ? '글을 쓸 때 입력한 이름 전체를 확인해 주세요.'
                  : '글쓰기 버튼으로 첫 훈련 기록이나 질문을 남겨 보세요.'}
              </p>
            </div>
          )}
          {busy && (
            <div className="board-wait" role="status">
              일지를 불러오는 중입니다…
            </div>
          )}
        </div>
        {error ? (
          <div className="board-wait" role="alert">
            {error}{' '}
            <button className="textlink" onClick={() => fetchPosts(query)}>
              다시 불러오기
            </button>
          </div>
        ) : (
          cursor &&
          !busy && (
            <button className="btn outline board-more" onClick={() => fetchPosts(query, cursor)}>
              더 보기
              <ChevronDown size={18} />
            </button>
          )
        )}
        <p className="board-note">
          <LockKeyhole size={15} />
          작성자 이름은 일부만 표시됩니다. 작성한 글은 이름 전체로 검색하세요.
        </p>
      </div>
      {dialog === 'write' ? (
        <WritePost close={close} saved={saved} />
      ) : (
        dialog && <ReadPost post={dialog} close={close} update={update} />
      )}
    </div>
  )
}
