import React, { useState, useEffect } from 'react'
import {
  Search,
  FileSpreadsheet,
  RefreshCw,
  Trash2,
  ArrowUpRight,
  Image,
  ChevronRight,
  LockKeyhole,
  Send,
  CheckCircle2,
} from 'lucide-react'
import { Dialog } from './ui'
import { journal, readRecords, errorMessage } from './trainingApi'
import TrainingEntry, { ReplyState, stamp } from './TrainingEntry'
import './training.css'

function Review({ record, close, onSaved }) {
  const [draft, edit] = useState(record.reply)
  const [busy, lock] = useState(false),
    [error, warn] = useState('')
  const dismiss = () => {
    if (!busy && (record.reply === draft || confirm('저장하지 않은 답글을 닫을까요?'))) close()
  }
  async function save(action, reply) {
    if (busy) return
    if (
      action === 'delete' &&
      !confirm(record.name + ' 학생의 ' + record.date + ' 일지와 답글을 영구 삭제할까요?')
    )
      return
    if (action === 'reply' && !reply && !confirm('이 일지의 답글만 삭제할까요?')) return
    lock(true)
    warn('')
    try {
      const result = await journal(action, {
        id: record.id,
        version: record.version,
        ...(action === 'reply' ? { reply } : {}),
      })
      onSaved(record.id, result.record)
    } catch (err) {
      warn(errorMessage(err))
    } finally {
      lock(false)
    }
  }
  return (
    <Dialog label="훈련일지 상세" className="log-review" close={dismiss}>
      <div className="eyebrow">TRAINING LOG</div>
      <TrainingEntry record={record} admin />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim()) save('reply', draft.trim())
        }}
      >
        <label>
          강사 답글
          <textarea
            name="reply"
            required
            rows={6}
            maxLength={4000}
            disabled={busy}
            value={draft}
            onChange={(e) => edit(e.target.value)}
            placeholder="학생이 확인할 수 있는 답글을 작성해 주세요."
          />
        </label>
        <div className="reply-foot">
          <small>
            {record.replied
              ? '마지막 답변 ' + stamp(record.replied)
              : '저장하면 학생이 바로 조회할 수 있습니다.'}
          </small>
          {record.reply && (
            <button className="textlink" disabled={busy} type="button" onClick={() => save('reply', '')}>
              답글 삭제
            </button>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="save-actions">
          <button type="button" className="danger" disabled={busy} onClick={() => save('delete')}>
            <Trash2 size={15} />
            일지 삭제
          </button>
          <button className="tool" type="button" onClick={dismiss} disabled={busy}>
            취소
          </button>
          <button
            className="tool main-tool"
            disabled={busy || !draft.trim() || draft.trim() === record.reply}
          >
            <Send />
            {busy ? '처리 중…' : record.reply ? '답글 수정' : '답글 등록'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
const blank = { q: '', from: '', to: '', status: '전체' }
const normalized = (s) => s.normalize('NFC').replace(/\s/g, '').toLowerCase()
export default function TrainingDesk({ editBanner }) {
  const [downloadError, showDownloadError] = useState('')
  const [records, set] = useState([]),
    [filters, filter] = useState(blank),
    [selected, select] = useState(null)
  const [loading, load] = useState(true),
    [exporting, download] = useState(false),
    [notice, tell] = useState(''),
    [error, warn] = useState(''),
    [limit, more] = useState(20)
  async function refresh() {
    load(true)
    warn('')
    tell('')
    showDownloadError('')
    set([])
    try {
      set(await readRecords())
    } catch (err) {
      warn(errorMessage(err))
    } finally {
      load(false)
    }
  }
  useEffect(() => {
    refresh()
  }, [])
  const filtered = records.filter(
    (r) =>
      normalized(r.name).includes(normalized(filters.q)) &&
      (!filters.from || r.date >= filters.from) &&
      (!filters.to || r.date <= filters.to) &&
      (filters.status === '전체' || (r.reply ? '답변 완료' : '답변 대기') === filters.status),
  )
  const change = (patch) => {
    filter({ ...filters, ...patch })
    more(20)
    tell('')
  }
  const onSaved = (id, record) => {
    select(null)
    set((all) => (record ? all.map((r) => (r.id === id ? record : r)) : all.filter((r) => r.id !== id)))
    tell(
      record ? (record.reply ? '답글을 저장했습니다.' : '답글을 삭제했습니다.') : '일지를 삭제했습니다.',
    )
  }
  async function excel() {
    if (exporting || !filtered.length) return
    download(true)
    tell('')
    showDownloadError('')
    try {
      const { exportTraining } = await import('./trainingExcel')
      await exportTraining(filtered)
      tell(filtered.length + '건을 엑셀로 내려받았습니다. 학생 정보가 담겨 있으니 안전하게 보관하세요.')
    } catch {
      showDownloadError('엑셀 다운로드에 실패했습니다. 다시 시도해 주세요.')
    } finally {
      download(false)
    }
  }
  const waiting = records.filter((r) => !r.reply).length
  return (
    <div className="log-desk">
      <div className="desk-head">
        <div>
          <h2>
            훈련일지 <small>{records.length}</small>
          </h2>
          <p>
            <LockKeyhole size={14} />
            관리자 전용 · 답변 대기 {waiting}건
          </p>
        </div>
        <div>
          <button type="button" className="tool" onClick={refresh} disabled={loading}>
            <RefreshCw />
            새로고침
          </button>
          <button
            type="button"
            className="tool main-tool"
            onClick={excel}
            disabled={loading || exporting || !filtered.length}
          >
            <FileSpreadsheet />
            {exporting ? '준비 중…' : '엑셀 다운로드'}
          </button>
        </div>
      </div>
      <div className="desk-links">
        <a href="/training" target="_blank" rel="noreferrer">
          훈련일지 게시판
          <ArrowUpRight size={14} />
        </a>
        <button type="button" onClick={editBanner}>
          <Image size={14} />
          배너 사진 변경
        </button>
      </div>
      <div className="log-filters">
        <label>
          학생 이름
          <span>
            <Search size={16} />
            <input
              type="search"
              name="studentSearch"
              placeholder="이름으로 검색"
              value={filters.q}
              onChange={(e) => change({ q: e.target.value })}
            />
          </span>
        </label>
        <label>
          훈련 시작일
          <input
            type="date"
            name="from"
            value={filters.from}
            onChange={(e) => change({ from: e.target.value })}
          />
        </label>
        <label>
          훈련 종료일
          <input
            type="date"
            name="to"
            value={filters.to}
            onChange={(e) => change({ to: e.target.value })}
          />
        </label>
        <label>
          답변 상태
          <select
            name="status"
            value={filters.status}
            onChange={(e) => change({ status: e.target.value })}
          >
            {['전체', '답변 대기', '답변 완료'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {filters.to && filters.from > filters.to && (
        <p className="error">종료일은 시작일 이후로 선택해 주세요.</p>
      )}
      <div className="results-line">
        <span>
          검색 결과 <b>{filtered.length}건</b> 전체가 엑셀에 포함됩니다.
        </span>
        <button className="textlink" onClick={() => change(blank)}>
          필터 초기화
        </button>
      </div>
      {downloadError && (
        <p className="error" role="alert">
          {downloadError}
        </p>
      )}
      {notice && (
        <div className="notice" role="status">
          <CheckCircle2 size={16} />
          {notice}
        </div>
      )}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : loading ? (
        <p>훈련일지를 불러오는 중입니다.</p>
      ) : !filtered.length ? (
        <p className="empty-logs">
          {records.length ? '검색 조건에 맞는 일지가 없습니다.' : '아직 등록된 훈련일지가 없습니다.'}
        </p>
      ) : (
        <>
          <div className="log-list">
            <div className="log-row log-list-head">
              <span>훈련 날짜</span>
              <span>학생 이름</span>
              <span>제목 · 훈련 내용 · 질문</span>
              <span>상태</span>
            </div>
            {filtered.slice(0, limit).map((r) => (
              <button
                className="log-row"
                key={r.id}
                onClick={() => {
                  tell('')
                  select(r)
                }}
              >
                <time>{r.date.replaceAll('-', '.')}</time>
                <strong>{r.name}</strong>
                <div>
                  <span className="desk-post-title">{r.title}</span>
                  {r.training && <span>{r.training}</span>}
                  {r.question && (
                    <span>
                      <b>Q</b> {r.question}
                    </span>
                  )}
                </div>
                <ReplyState done={!!r.reply} />
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
          {limit < filtered.length && (
            <button className="tool more-logs" onClick={() => more(limit + 20)}>
              20건 더 보기
            </button>
          )}
        </>
      )}
      {selected && <Review record={selected} close={() => select(null)} onSaved={onSaved} />}
    </div>
  )
}
