import React, { useState, useRef, useEffect } from 'react'
import { ArrowLeft, Trash2, Copy, CalendarDays, Clock3, Save } from 'lucide-react'
import { PhotoPicker, publishImages } from './PhotoPicker'
import {
  tabs,
  schema,
  entries,
  validateEntry,
  picture,
  dateField,
  checkField,
  numberField,
  singleTabs,
} from './management'
import { usePlacement } from './Preview'
import { Benefits, Connections, BlockEditor } from './CommunityFields'

const multiLine = [
  'plan',
  'desc',
  'membership',
  'shoot',
  'sessions',
  'free',
  'story',
  'condition',
  'includes',
  'excludes',
  'packing',
  'insurance',
]
const hints = {
  cost: '예) 1500000 또는 1,200 USD',
  date: '예) 1월 중순 예정',
  coach: '미입력 시 전체 강사 안내',
  time: '시간을 비우면 종일 일정',
  kakao: 'https://open.kakao.com/…',
}
export default function EntryForm({
  tab,
  entry,
  exists,
  persist,
  exit,
  clone,
  setDirty,
  setSaving,
  open,
  modal,
  initialField,
  page,
}) {
  const [draft, set] = useState(entry),
    [message, notify] = useState(''),
    [busy, lock] = useState(false)
  const batch = tab === 'photos' && !exists
  const [active, focus] = useState(initialField || '')
  const form = useRef(null)
  useEffect(() => {
    if (!initialField || modal || active !== initialField) return
    const el = form.current?.querySelector(
      '[name="' + initialField + '"],[data-field="' + initialField + '"]',
    )
    if (el) {
      el.classList.add('selected-field')
      const rect = el.getBoundingClientRect()
      if (rect.bottom > innerHeight - 110) el.scrollIntoView({ block: 'center' })
      return () => el.classList.remove('selected-field')
    }
  }, [initialField, modal, active])
  const { preview, button, crumb } = usePlacement(tab, draft, batch, active, exists, page)
  const singleton = singleTabs.includes(tab)
  const update = (patch) => {
    set((current) => ({ ...current, ...patch }))
    notify('')
    setDirty(true)
  }
  const change = (key, value) => {
    focus(key)
    update({ [key]: value, ...(key === 'startDate' && draft.endDate < value ? { endDate: '' } : {}) })
  }
  const isTrip = tab === 'tours',
    event = tab === 'events'
  function field(key, label) {
    if (key === 'benefits')
      return <Benefits key={key} benefits={draft.benefits} change={change} focus={focus} />
    if (key === 'blocks') return <BlockEditor key={key} draft={draft} change={change} open={open} />
    if (picture(tab, key)) {
      const name = batch ? 'batch' : key
      return (
        <PhotoPicker
          key={key}
          field={key}
          label={batch ? '갤러리 사진 (여러 장 선택 가능)' : label}
          value={draft[name]}
          onChange={(p) => change(name, p)}
          multiple={batch || key === 'gallery'}
          required={
            ['photos', 'slides', 'services', 'courses', 'tours', 'posts'].includes(tab) &&
            key === 'image'
          }
          disabled={busy}
        />
      )
    }
    if (isTrip && ((key === 'date' && draft.startDate) || (key === 'calendar' && !draft.startDate)))
      return null
    if (key === 'repeat')
      return exists ? null : (
        <label key={key}>
          반복
          <select name={key} value={draft.repeat || 1} onChange={(e) => change(key, e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option value={i + 1} key={i}>
                {i ? '매주 · 총 ' + (i + 1) + '회' : '반복 안 함'}
              </option>
            ))}
          </select>
          <small>저장 후 회차별로 변경할 수 있습니다.</small>
        </label>
      )
    if (checkField(key))
      return (
        <label key={key} className="check full">
          <input
            type="checkbox"
            name={key}
            checked={draft[key] ?? key === 'calendar'}
            onChange={(e) => change(key, e.target.checked)}
          />
          {label}
        </label>
      )
    const select = typeof label === 'object'
    const caption = select
      ? { type: '종류', link: '연결 페이지', status: '모집 상태', group: '사진 분류' }[key]
      : label
    const wide = multiLine.includes(key)
    const required =
      (key === 'title' && !event && !batch) ||
      ['price', 'button', 'members', 'training', 'regular', 'trips'].includes(key) ||
      (key === 'desc' && !isTrip && tab !== 'community') ||
      key === 'url' ||
      (key === 'date' && !isTrip)
    const time = key === 'from' || key === 'until'
    const inputType = dateField(tab, key)
      ? 'date'
      : numberField(tab, key)
        ? 'number'
        : time
          ? 'time'
          : key === 'email'
            ? 'email'
            : ['kakao', 'store', 'article', 'url'].includes(key)
              ? 'url'
              : 'text'
    const props = {
      name: key,
      required,
      value: draft[key] ?? '',
      onChange: (e) => change(key, e.target.value),
      placeholder:
        key === 'title' && event
          ? draft.type
          : batch && key === 'title'
            ? '비우면 분류명으로 자동 생성'
            : hints[key],
    }
    const options = select
      ? Array.isArray(label)
        ? label.map((v) => [v, v])
        : Object.entries(label)
      : []
    return (
      <React.Fragment key={key}>
        <label className={wide ? 'full' : ''}>
          {caption}
          {required ? ' *' : ''}
          {select ? (
            <select {...props}>
              {options.map(([v, l]) => (
                <option value={v} key={v}>
                  {l}
                </option>
              ))}
            </select>
          ) : wide ? (
            <textarea {...props} rows={['story', 'plan'].includes(key) ? 5 : 3} />
          ) : (
            <input
              {...props}
              type={inputType}
              min={
                inputType === 'number'
                  ? key === 'capacity'
                    ? 1
                    : 0
                  : key === 'endDate'
                    ? draft.startDate || draft.date
                    : undefined
              }
              maxLength={
                key === 'title'
                  ? tab === 'slides'
                    ? 13
                    : 80
                  : key === 'second'
                    ? 14
                    : key === 'button'
                      ? 12
                      : undefined
              }
              pattern={key.startsWith('cal') ? '.+@.+' : undefined}
            />
          )}
        </label>
        {key === 'until' && (
          <div className="full presets">
            {draft.legacyTime && <small>기존 시간 {draft.legacyTime}</small>}
            {[
              ['종일', '', ''],
              ['오전', '09:00', '12:00'],
              ['오후', '14:00', '17:00'],
              ['저녁', '19:00', '21:00'],
            ].map(([label, from, until]) => (
              <button type="button" key={label} onClick={() => update({ from, until, legacyTime: '' })}>
                <Clock3 />
                {label}
                {from && ' ' + from + '–' + until}
              </button>
            ))}
          </div>
        )}
        {key === 'booked' && draft.capacity > 0 && (
          <div className="full live-seats">
            잔여 {Math.max(0, draft.capacity - (+draft.booked || 0))}석 / 정원 {draft.capacity}명
          </div>
        )}
        {isTrip && key === 'plan' && (
          <button
            type="button"
            className="tool template full"
            onClick={() => {
              if (!draft.plan || confirm('작성한 일정 대신 예시 일정을 넣을까요?'))
                change(
                  'plan',
                  '1일차 · 도착과 휴식\n2일차 · 오전 및 오후 다이빙\n3일차 · 오전 및 오후 다이빙\n4일차 · 현지 관광\n5일차 · 귀국',
                )
            }}
          >
            <CalendarDays />
            4박 5일 예시 넣기
          </button>
        )}
      </React.Fragment>
    )
  }
  async function submit(e, remove = false) {
    e?.preventDefault()
    if (busy) return
    if (remove && !confirm('이 항목을 사이트에서 삭제할까요?')) return
    if (!remove) {
      if (e.currentTarget.querySelector('[data-busy=yes]'))
        return notify('사진이 준비될 때까지 기다려 주세요.')
      const issue = validateEntry(tab, draft, batch)
      if (issue) return notify(issue)
    }
    lock(true)
    setSaving(true)
    try {
      const published = remove ? [] : entries(tab, await publishImages(draft, notify), batch)
      notify('저장하고 있습니다…')
      await persist(published, remove)
    } catch (err) {
      notify(
        err.message === 'conflict'
          ? '다른 곳에서 내용이 변경됐습니다. 목록으로 돌아가 최신 내용을 확인해 주세요.'
          : err.code?.startsWith('storage/')
            ? '사진 업로드에 실패했습니다. 네트워크와 관리자 권한을 확인해 주세요.'
            : err.message === 'maxSlides'
              ? '메인 슬라이드는 최대 5개까지 등록할 수 있습니다.'
              : err.message === 'lastSlide'
                ? '메인 슬라이드는 한 장 이상 남겨주세요.'
                : '저장에 실패했습니다. 네트워크와 관리자 권한을 확인해 주세요.',
      )
    } finally {
      lock(false)
      setSaving(false)
    }
  }
  return (
    <div className="edit-layout">
      <form
        ref={form}
        className="entry"
        onSubmit={submit}
        onFocusCapture={(e) => {
          const key = e.target.closest('[data-field]')?.dataset.field || e.target.name
          if (key) focus(key)
        }}
      >
        <div className="flex">
          {!modal ? (
            <button onClick={exit} type="button" className="back">
              <ArrowLeft />
              {singleton ? '돌아가기' : '목록으로'}
            </button>
          ) : (
            <span className="modal-kicker">캘린더</span>
          )}
          {exists && !singleton && tab !== 'photos' && (
            <button type="button" className="tool" disabled={busy} onClick={clone}>
              <Copy />
              복제해서 추가
            </button>
          )}
        </div>
        <h2>
          {event ? '일정' : tabs[tab]} {exists || singleton ? '수정' : '추가'}
        </h2>
        {event && <p>사이트에 공개됩니다. 이름이나 연락처는 쓰지 마세요. 시간은 한국 기준입니다.</p>}
        {crumb}
        {schema[tab].map(([title, fields], i) => (
          <fieldset key={title} disabled={busy} className="form">
            <h3 className="full">
              {schema[tab].length > 1 && <small>0{i + 1}</small>}
              {title}
            </h3>
            {title === 'Google 캘린더' && (
              <p className="full">
                전체 공개로 설정한 캘린더 ID만 입력하세요. 비공개 주소를 넣지 마세요.
              </p>
            )}
            {tab === 'community' && i === 0 && <Connections />}
            {Object.entries(fields).map(([key, label]) => field(key, label))}
          </fieldset>
        ))}
        <div className="save-area">
          {message && (
            <div role="status" className={busy ? '' : 'error'}>
              {message}
            </div>
          )}
          <div className="save-actions">
            {exists && !singleton && (
              <button
                type="button"
                className="danger"
                disabled={busy}
                onClick={() => submit(null, true)}
              >
                <Trash2 size={16} />
                삭제
              </button>
            )}
            {button}
            <button type="button" className="tool cancel-btn" disabled={busy} onClick={exit}>
              취소
            </button>
            <button type="submit" className="tool main-tool" disabled={busy}>
              <Save size={16} />
              저장
            </button>
          </div>
        </div>
      </form>
      {preview}
    </div>
  )
}
