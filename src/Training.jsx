import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  NotebookPen,
  MessageCircle,
  LockKeyhole,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react'
import { Banner, usePreview } from './ui'
import { today } from './dates'
import { journal, errorMessage } from './trainingApi'
import TrainingEntry from './TrainingEntry'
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

export default function Training() {
  const [mode, setMode] = useState('write'),
    [busy, lock] = useState(false),
    [error, warn] = useState('')
  const [records, setRecords] = useState(null),
    [saved, complete] = useState(null)
  const preview = usePreview().path
  const panel = useRef(null),
    nonce = useRef(null)
  const [lastDate, rememberDate] = useState(null)
  const writing = mode === 'write'
  function top() {
    requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start' }))
  }
  function reset(next) {
    if (
      writing &&
      next === 'read' &&
      Array.from(panel.current.querySelectorAll('textarea')).some((el) => el.value.trim()) &&
      !confirm('작성 중인 내용이 사라집니다. 일지 조회로 이동할까요?')
    )
      return
    rememberDate(next === 'read' ? saved?.date : null)
    setMode(next)
    nonce.current = null
    warn('')
    complete(null)
    setRecords(null)
    top()
  }
  useEffect(() => {
    if (!records) return
    const close = () => setRecords(null)
    const timer = setTimeout(close, 300000)
    window.addEventListener('pagehide', close)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', close)
    }
  }, [records])
  async function submit(e) {
    e.preventDefault()
    if (busy || preview) return
    const form = e.currentTarget,
      input = Object.fromEntries(new FormData(form))
    const data = { name: input.name.trim(), date: input.date, password: input.password }
    if (!data.name) return warn('학생 이름을 입력해 주세요.')
    if (data.password.trim().length < 8) return warn('비밀번호를 8자 이상 입력해 주세요.')
    if (writing) {
      if (!input.training.trim() && !input.question.trim())
        return warn('훈련 내용이나 궁금한 내용을 한 가지 이상 적어 주세요.')
      if (input.repeat !== input.password) return warn('비밀번호가 서로 다릅니다.')
      if (!nonce.current) nonce.current = crypto.randomUUID()
      Object.assign(data, {
        training: input.training.trim(),
        question: input.question.trim(),
        consent: input.consent === 'on',
        nonce: nonce.current,
      })
    }
    warn('')
    lock(true)
    try {
      const result = await journal(mode, data)
      form.reset()
      if (writing) complete({ date: data.date })
      else setRecords(result.records)
      top()
    } catch (err) {
      warn(errorMessage(err))
    } finally {
      lock(false)
    }
  }
  return (
    <div className="journal-page">
      <Banner
        label="TRAINING LOG"
        title="훈련일지 작성"
        desc="오늘의 훈련을 기록하고, 궁금한 점은 강사에게 물어보세요."
      />
      <div className="log-layout wrap">
        <div className="log-panel" ref={panel}>
          <div className="log-tabs">
            <button
              aria-pressed={writing}
              disabled={busy}
              onClick={() => {
                if (!writing || saved) reset('write')
              }}
            >
              <NotebookPen />
              일지 작성
            </button>
            <button
              aria-pressed={!writing}
              disabled={busy}
              onClick={() => {
                if (writing || records) reset('read')
              }}
            >
              <MessageCircle />내 일지·답글 확인
            </button>
          </div>
          {saved ? (
            <div className="log-success" role="status">
              <CheckCircle2 size={46} />
              <h2>훈련일지를 등록했습니다.</h2>
              <p>
                훈련 날짜 <b>{saved.date.replaceAll('-', '.')}</b>
              </p>
              <p>
                학생 이름과 위 날짜, 설정한 비밀번호로
                <br />내 일지와 강사의 답글을 확인하세요.
              </p>
              <button className="btn primary" onClick={() => reset('read')}>
                내 일지·답글 확인 <ArrowRight size={18} />
              </button>
              <button className="textlink" onClick={() => reset('write')}>
                새 일지 작성
              </button>
            </div>
          ) : records ? (
            <div className="log-results">
              <div className="log-line">
                <h2>내 훈련일지</h2>
                <button className="log-lock" onClick={() => reset('read')}>
                  <LockKeyhole size={15} />
                  닫기
                </button>
              </div>
              <small>개인정보 보호를 위해 5분 후 자동으로 닫힙니다.</small>
              {records.map((r, i) => (
                <TrainingEntry key={i} record={r} />
              ))}
              <button className="btn outline" onClick={() => reset('read')}>
                다른 일지 확인
              </button>
            </div>
          ) : (
            <form key={mode} className="log-form" onSubmit={submit} autoComplete="off">
              <div className="log-line">
                <h2>{writing ? '훈련 기록과 질문' : '내 일지 찾기'}</h2>
                <span className="privacy-badge">
                  <LockKeyhole size={14} />
                  비공개
                </span>
              </div>
              <p>
                {writing
                  ? '훈련 내용과 질문 중 하나만 작성해도 됩니다.'
                  : '작성할 때 입력한 이름, 훈련 날짜와 비밀번호를 입력하세요.'}
              </p>
              <fieldset disabled={busy}>
                <div className="log-pair">
                  <label>
                    학생 이름
                    <input
                      name="name"
                      maxLength={40}
                      required
                      placeholder="이름을 입력해 주세요"
                      autoComplete="off"
                    />
                  </label>
                  <label>
                    훈련 날짜
                    <input
                      type="date"
                      name="date"
                      required
                      defaultValue={lastDate || today()}
                      min="1900-01-01"
                      max="2099-12-31"
                    />
                  </label>
                </div>
                {writing && (
                  <>
                    <label>
                      훈련 내용
                      <textarea
                        name="training"
                        rows={5}
                        maxLength={4000}
                        placeholder="연습한 동작, 훈련 시간이나 기록, 어려웠던 부분을 적어 주세요."
                      />
                    </label>
                    <label>
                      궁금한 내용
                      <textarea
                        name="question"
                        rows={4}
                        maxLength={4000}
                        placeholder="강사에게 물어보고 싶은 내용을 자유롭게 적어 주세요."
                      />
                    </label>
                  </>
                )}
                <div className={writing ? 'log-pair' : ''}>
                  <Password writing={writing} />
                  {writing && <Password writing confirm />}
                </div>
                {writing && (
                  <>
                    <small>
                      다른 사람이 추측하기 어려운 일지 전용 비밀번호를 정해 주세요. 등록 후에는
                      비밀번호를 찾을 수 없습니다.
                    </small>
                    <div className="log-consent">
                      <label className="check">
                        <input type="checkbox" name="consent" required />
                        개인정보 수집·이용에 동의합니다. (필수)
                      </label>
                      <p>
                        훈련 이력 관리와 답변을 위해 이름, 날짜, 작성 내용과 비밀번호 확인값을 삭제 요청
                        처리 또는 관리자 삭제 시까지 보관합니다. 동의하지 않으면 등록할 수 없습니다.{' '}
                        <Link className="textlink" to="/privacy" target="_blank">
                          개인정보처리방침
                        </Link>
                      </p>
                    </div>
                  </>
                )}
                {error && (
                  <div className="error" role="alert">
                    {error}
                  </div>
                )}
                <button type="submit" className="btn primary" disabled={busy}>
                  {busy ? '처리 중…' : writing ? '비공개로 등록하기' : '일지와 답글 보기'}
                  <ArrowRight size={18} />
                </button>
              </fieldset>
            </form>
          )}
        </div>
        <aside className="journal-guide">
          <span className="eyebrow">PRIVATE LOG</span>
          <h3>이렇게 이용하세요</h3>
          <div>
            <ShieldCheck />
            <div>
              <strong>로그인 없이 비공개로</strong>
              <p>글은 공개 목록에 올라가지 않습니다. 연락처나 민감한 개인정보는 적지 마세요.</p>
            </div>
          </div>
          <div>
            <CalendarDays />
            <div>
              <strong>훈련한 날짜로 기록</strong>
              <p>
                질문만 남길 때는 오늘 날짜를 선택하세요. 작성일과 훈련일이 다르면 훈련일로 조회합니다.
              </p>
            </div>
          </div>
          <div>
            <MessageCircle />
            <div>
              <strong>강사 답글 확인</strong>
              <p>
                ‘내 일지·답글 확인’에서 같은 이름과 날짜, 비밀번호로 작성한 글을 모아 볼 수 있습니다.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
